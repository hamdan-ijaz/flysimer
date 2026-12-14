import crypto from 'crypto'
import { verifyToken } from './token.js'

function timingSafeEqualStr(a, b) {
  const bufA = Buffer.from(a)
  const bufB = Buffer.from(b)
  if (bufA.length !== bufB.length) return false
  return crypto.timingSafeEqual(bufA, bufB)
}

// Accepts either the VPS crontab's shared secret OR a logged-in admin - lets
// the same handler serve both the scheduled cron hit and the manual
// "sync now" button in the admin System screen.
export function withCronOrAdmin(handler) {
  return async (req, res) => {
    const header = req.headers.authorization || ''
    const token = header.startsWith('Bearer ') ? header.slice(7) : null
    const secret = process.env.CRON_SECRET

    if (token && secret && timingSafeEqualStr(token, secret)) {
      return handler(req, res)
    }

    const result = token ? await verifyToken(token) : null
    if (result?.user?.is_admin) {
      req.user = result.user
      return handler(req, res)
    }

    return res.status(401).json({ message: 'Unauthenticated.' })
  }
}
