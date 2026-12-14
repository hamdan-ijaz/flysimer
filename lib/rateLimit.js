import { prisma } from './db.js'

// Fixed 60s window, counter stored in the same `cache` table Laravel's own
// RateLimiter used (CACHE_STORE=database) - DB-backed rather than in-memory
// so it's shared correctly across this app's PM2 cluster workers (same
// reasoning as lib/esim/triposim.js's oauth token cache).
const WINDOW_SECONDS = 60

export function getClientIp(req) {
  const xff = req.headers['x-forwarded-for']
  if (xff) return String(xff).split(',')[0].trim()
  const xri = req.headers['x-real-ip']
  if (xri) return String(xri).trim()
  return req.socket?.remoteAddress || 'unknown'
}

// Load-tested with 20 concurrent requests against a limit of 10 - twice.
// First attempt (separate read, then write "count+1") let all 20 through:
// every concurrent request read the same stale count before any of them
// had written their increment back - a lost-update race. Second attempt
// split "first hit in a window" (upsert, unconditionally allowed) from
// "Nth hit" (a separate atomic increment) - also let all 20 through,
// because MySQL's INSERT...ON DUPLICATE KEY UPDATE never throws a conflict
// to fall into the increment path; every concurrent caller just took the
// "first hit" branch and was unconditionally allowed.
//
// Fixed by collapsing both cases into ONE atomic statement: INSERT ... ON
// DUPLICATE KEY UPDATE with LAST_INSERT_ID(expr) on both the insert and
// update branches. The counter arithmetic runs server-side under the row's
// lock, so every concurrent caller - whether it's the very first request
// for this key or the 20th - gets handed back a genuinely distinct,
// correctly-sequenced count instead of racing on a client-side
// read-modify-write.
export async function checkRateLimit(bucket, identifier, limitPerMinute) {
  const key = `ratelimit:${bucket}:${identifier}`
  const nowSeconds = Math.floor(Date.now() / 1000)
  const windowExpiration = nowSeconds + WINDOW_SECONDS

  // LAST_INSERT_ID() is per-session state, so the INSERT and the SELECT
  // that reads it back must share one connection - $transaction pins both
  // to the same session.
  const newCount = await prisma.$transaction(async (tx) => {
    await tx.$executeRaw`
      INSERT INTO cache (\`key\`, value, expiration)
      VALUES (${key}, LAST_INSERT_ID(1), ${windowExpiration})
      ON DUPLICATE KEY UPDATE
        value = IF(expiration > ${nowSeconds}, LAST_INSERT_ID(CAST(value AS UNSIGNED) + 1), LAST_INSERT_ID(1)),
        expiration = IF(expiration > ${nowSeconds}, expiration, ${windowExpiration})
    `
    const rows = await tx.$queryRaw`SELECT LAST_INSERT_ID() AS id`
    return Number(rows[0].id)
  })

  if (newCount > limitPerMinute) {
    const fresh = await prisma.cache.findUnique({ where: { key } })
    return { allowed: false, retryAfter: Math.max((fresh?.expiration ?? windowExpiration) - nowSeconds, 1) }
  }
  return { allowed: true }
}

export function withRateLimit(bucket, limitPerMinute, handler) {
  return async (req, res) => {
    const ip = getClientIp(req)
    const result = await checkRateLimit(bucket, ip, limitPerMinute)
    if (!result.allowed) {
      res.setHeader('Retry-After', String(result.retryAfter))
      return res.status(429).json({ error: 'Too many requests. Please try again shortly.' })
    }
    return handler(req, res)
  }
}
