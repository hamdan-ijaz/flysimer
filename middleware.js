import { NextResponse } from 'next/server'

export const config = { matcher: ['/admin/:path*', '/api/v1/admin/:path*'] }

// Always trusted regardless of the allowlist - this is how the Next.js dev
// server (and any direct same-machine request) shows up; the X-Forwarded-For
// it sets is "::ffff:127.0.0.1" (IPv4-mapped IPv6), not plain "127.0.0.1".
const LOCAL_IPS = new Set(['127.0.0.1', '::1'])

function getClientIp(req) {
  const xff = req.headers.get('x-forwarded-for')
  if (xff) return xff.split(',')[0].trim()
  const xri = req.headers.get('x-real-ip')
  if (xri) return xri.trim()
  return null
}

function normalizeIp(ip) {
  if (!ip) return ip
  return ip.startsWith('::ffff:') ? ip.slice(7) : ip
}

export function middleware(req) {
  const allowed = (process.env.ADMIN_ALLOWED_IPS || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)

  if (allowed.length === 0) return NextResponse.next()

  const ip = normalizeIp(getClientIp(req))

  if (ip && (LOCAL_IPS.has(ip) || allowed.includes(ip))) return NextResponse.next()

  // Fail closed (not open) on anything else, including a missing IP - this
  // route is security-sensitive, so an unexpected proxy setup should block
  // access rather than silently let it through.
  if (req.nextUrl.pathname.startsWith('/api/')) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 })
  }

  // Rewrite to the site's real 404 page (same HTML everyone else gets for a
  // genuinely missing route) instead of a bare "Not Found" string - an
  // IP-blocked visitor shouldn't be able to tell this route exists at all,
  // let alone that it's gated rather than simply absent.
  const url = req.nextUrl.clone()
  url.pathname = '/404'
  return NextResponse.rewrite(url, { status: 404 })
}
