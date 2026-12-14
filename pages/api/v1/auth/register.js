import { prisma } from '../../../../lib/db.js'
import { sendError } from '../../../../lib/api/serialize.js'
import { hashPassword } from '../../../../lib/auth/password.js'
import { issueOtp } from '../../../../lib/auth/otp.js'
import { withRateLimit } from '../../../../lib/rateLimit.js'

const NAME_RE = /^[\p{L}\p{M} .'-]+$/u
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const WHATSAPP_RE = /^\+?[0-9 \-()]{6,20}$/

function stripTags(value) {
  return String(value).replace(/<[^>]*>/g, '')
}

async function handler(req, res) {
  if (req.method !== 'POST') return sendError(res, 405, 'Method not allowed')
  const body = req.body || {}

  // Honeypot: hidden field real users never fill in. Respond with the same
  // success shape, without creating an account or sending an OTP.
  if (body.company_website) {
    return res.status(201).json({ data: { email: String(body.email || '').toLowerCase(), verify_required: true } })
  }

  const errors = {}

  const name = typeof body.name === 'string' ? body.name.trim() : ''
  if (!name || name.length < 2 || name.length > 255 || !NAME_RE.test(name)) {
    errors.name = ['The name field is invalid.']
  }

  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : ''
  if (!email || email.length > 254 || !EMAIL_RE.test(email)) {
    errors.email = ['The email field must be a valid email address.']
  }

  const password = typeof body.password === 'string' ? body.password : ''
  if (!password || password.length < 8 || password.length > 255) {
    errors.password = ['The password field must be at least 8 characters.']
  } else if (password !== body.password_confirmation) {
    errors.password = ['The password confirmation does not match.']
  }

  let whatsappNumber = null
  if (body.whatsapp_number) {
    if (!WHATSAPP_RE.test(body.whatsapp_number)) {
      errors.whatsapp_number = ['The whatsapp number format is invalid.']
    } else {
      whatsappNumber = stripTags(body.whatsapp_number)
    }
  }

  if (Object.keys(errors).length) {
    return res.status(422).json({ message: 'The given data was invalid.', errors })
  }

  const existing = await prisma.users.findUnique({ where: { email } })
  if (existing) {
    return res.status(422).json({
      message: 'The given data was invalid.',
      errors: { email: ['The email has already been taken.'] },
    })
  }

  const user = await prisma.users.create({
    data: {
      name: stripTags(name),
      email,
      password: await hashPassword(password),
      whatsapp_number: whatsappNumber,
      provider: 'email',
      created_at: new Date(),
      updated_at: new Date(),
    },
  })

  await issueOtp(user)

  // No token yet - the account can't sign in until the OTP is verified.
  res.status(201).json({ data: { email: user.email, verify_required: true } })
}

export default withRateLimit('auth', 10, handler)
