import { prisma } from '../../../../lib/db.js'
import { sendError } from '../../../../lib/api/serialize.js'
import { verifyPassword } from '../../../../lib/auth/password.js'
import { createToken } from '../../../../lib/auth/token.js'
import { formatUser } from '../../../../lib/auth/user.js'
import { withRateLimit } from '../../../../lib/rateLimit.js'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

async function handler(req, res) {
  if (req.method !== 'POST') return sendError(res, 405, 'Method not allowed')
  const body = req.body || {}

  // Explicit type checks, not just truthiness - req.body.email could be an
  // array/object (e.g. `email[]=x`), which is truthy but not a string, and
  // would otherwise reach bcrypt.compare() or a Prisma query with the wrong
  // shape instead of a clean validation error.
  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : ''
  const password = typeof body.password === 'string' ? body.password : ''

  const errors = {}
  if (!email || email.length > 254 || !EMAIL_RE.test(email)) {
    errors.email = ['The email field must be a valid email address.']
  }
  if (!password || password.length > 255) {
    errors.password = ['The password field is required.']
  }
  if (Object.keys(errors).length) {
    return res.status(422).json({ message: 'The given data was invalid.', errors })
  }

  const user = await prisma.users.findUnique({ where: { email } })
  const valid = user?.password ? await verifyPassword(password, user.password) : false

  if (!user || !valid) {
    return res.status(422).json({
      message: 'The given data was invalid.',
      errors: { email: ['These credentials do not match our records.'] },
    })
  }

  if (!user.email_verified_at) {
    return res.status(403).json({ error: 'Please verify your email before signing in.', code: 'email_not_verified' })
  }

  const token = await createToken(user.id)
  res.status(200).json({ data: { user: formatUser(user), token } })
}

export default withRateLimit('auth', 10, handler)
