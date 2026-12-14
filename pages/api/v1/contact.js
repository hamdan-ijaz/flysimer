import { prisma } from '../../../lib/db.js'
import { sendError } from '../../../lib/api/serialize.js'
import { withRateLimit } from '../../../lib/rateLimit.js'

const NAME_RE = /^[\p{L}\p{M} .'-]+$/u
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function stripTags(value) {
  return String(value).replace(/<[^>]*>/g, '')
}

async function handler(req, res) {
  if (req.method !== 'POST') return sendError(res, 405, 'Method not allowed')
  const body = req.body || {}

  // Honeypot: hidden field real visitors never fill in. Respond exactly
  // like a genuine success without touching the database, so scripted spam
  // has no signal that it was caught.
  if (body.company_website) {
    return res.status(201).json({ data: { message: "Thanks — we'll get back to you soon." } })
  }

  const name = typeof body.name === 'string' ? body.name.trim() : ''
  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : ''
  const subject = typeof body.subject === 'string' ? body.subject.trim() : ''
  const message = typeof body.message === 'string' ? body.message.trim() : ''

  const errors = {}
  if (!name || name.length < 2 || name.length > 255 || !NAME_RE.test(name)) {
    errors.name = ['The name field is invalid.']
  }
  if (!email || email.length > 254 || !EMAIL_RE.test(email)) {
    errors.email = ['The email field must be a valid email address.']
  }
  if (!subject || subject.length < 2 || subject.length > 255) {
    errors.subject = ['The subject field is invalid.']
  }
  if (!message || message.length < 10 || message.length > 5000) {
    errors.message = ['The message field must be at least 10 characters.']
  }
  if (Object.keys(errors).length) {
    return res.status(422).json({ message: 'The given data was invalid.', errors })
  }

  await prisma.contact_messages.create({
    data: {
      name: stripTags(name),
      email,
      subject: stripTags(subject),
      message: stripTags(message),
      created_at: new Date(),
      updated_at: new Date(),
    },
  })

  res.status(201).json({ data: { message: "Thanks — we'll get back to you soon." } })
}

// Writes a DB row per submission - cap well below checkout's limit since
// there's no legitimate reason to submit the form repeatedly (matches the
// Laravel app's 'contact' rate limiter bucket).
export default withRateLimit('contact', 5, handler)
