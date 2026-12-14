import { prisma } from '../../../../../lib/db.js'
import { verifyPassword } from '../../../../../lib/auth/password.js'
import { createToken } from '../../../../../lib/auth/token.js'
import { createChallenge } from '../../../../../lib/auth/adminChallenge.js'
import { formatUser } from '../../../../../lib/auth/user.js'
import { sendData, sendError } from '../../../../../lib/api/serialize.js'
import { withRateLimit } from '../../../../../lib/rateLimit.js'

async function handler(req, res) {
  if (req.method !== 'POST') return sendError(res, 405, 'Method not allowed')

  const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : ''
  const password = typeof req.body?.password === 'string' ? req.body.password : ''
  if (!email || email.length > 254 || !password || password.length > 255) {
    return sendError(res, 422, 'Email and password are required')
  }

  const user = await prisma.users.findUnique({ where: { email } })
  const valid = user && (await verifyPassword(password, user.password))

  // Same error for "no such user", "wrong password", and "not an admin" -
  // this endpoint must never reveal which one failed, otherwise it becomes
  // a way to fingerprint which emails hold an admin account.
  if (!valid || !user.is_admin) return sendError(res, 401, 'Invalid credentials')

  if (user.two_factor_enabled) {
    return sendData(res, { requires_2fa: true, challenge: createChallenge(user.id.toString()) })
  }

  const token = await createToken(user.id)
  sendData(res, { requires_2fa: false, token, user: formatUser(user) })
}

export default withRateLimit('auth', 10, handler)
