import { prisma } from '../../../../lib/db.js'
import { sendError } from '../../../../lib/api/serialize.js'
import { issueOtp } from '../../../../lib/auth/otp.js'
import { withRateLimit } from '../../../../lib/rateLimit.js'

async function handler(req, res) {
  if (req.method !== 'POST') return sendError(res, 405, 'Method not allowed')
  const body = req.body || {}
  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : ''

  // Same generic response whether or not the account exists, so this
  // endpoint can't be used to enumerate registered emails.
  if (email) {
    const user = await prisma.users.findUnique({ where: { email } })
    if (user && !user.email_verified_at) await issueOtp(user)
  }

  res.status(200).json({ data: { success: true } })
}

// Tighter than 'auth' - this emails whatever address is given, so the limit
// doubles as a cap on how fast this endpoint can be used to spam a stranger's inbox.
export default withRateLimit('otp', 3, handler)
