import crypto from 'crypto'

// Stateless signed token for the password->TOTP handoff during admin login -
// no DB/memory storage needed, which matters because this app runs under
// PM2 cluster mode (2 workers): an in-memory Map here would only be visible
// to whichever worker issued it, so step 2 could hit the other worker and
// fail to find it. A short TTL (2 min) keeps a leaked challenge low-value -
// it only proves the password was already correct, not the 2FA code.
const SECRET = process.env.ADMIN_2FA_CHALLENGE_SECRET
const TTL_MS = 2 * 60 * 1000

export function createChallenge(userId) {
  const expires = Date.now() + TTL_MS
  const payload = `${userId}.${expires}`
  const sig = crypto.createHmac('sha256', SECRET).update(payload).digest('hex')
  return `${payload}.${sig}`
}

export function verifyChallenge(token) {
  if (!token || typeof token !== 'string') return null
  const parts = token.split('.')
  if (parts.length !== 3) return null
  const [userId, expires, sig] = parts

  const expected = crypto.createHmac('sha256', SECRET).update(`${userId}.${expires}`).digest('hex')
  const expectedBuf = Buffer.from(expected)
  const sigBuf = Buffer.from(sig)
  if (expectedBuf.length !== sigBuf.length || !crypto.timingSafeEqual(expectedBuf, sigBuf)) return null
  if (Date.now() > Number(expires)) return null

  return userId
}
