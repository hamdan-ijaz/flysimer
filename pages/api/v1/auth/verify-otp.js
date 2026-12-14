import { prisma } from '../../../../lib/db.js'
import { sendError } from '../../../../lib/api/serialize.js'
import { verifyPassword } from '../../../../lib/auth/password.js'
import { createToken } from '../../../../lib/auth/token.js'
import { formatUser } from '../../../../lib/auth/user.js'
import { withRateLimit } from '../../../../lib/rateLimit.js'

async function handler(req, res) {
  if (req.method !== 'POST') return sendError(res, 405, 'Method not allowed')
  const body = req.body || {}
  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : ''
  const otp = typeof body.otp === 'string' ? body.otp : ''

  if (!email || !/^\d{6}$/.test(otp)) {
    return res.status(422).json({
      message: 'The given data was invalid.',
      errors: { otp: ['This code is invalid or has expired.'] },
    })
  }

  const user = await prisma.users.findUnique({ where: { email } })
  const notExpired = user?.otp_expires_at && user.otp_expires_at > new Date()
  const valid = user?.otp_code && notExpired ? await verifyPassword(String(otp), user.otp_code) : false

  if (!user || !valid) {
    return res.status(422).json({
      message: 'The given data was invalid.',
      errors: { otp: ['This code is invalid or has expired.'] },
    })
  }

  const verified = await prisma.users.update({
    where: { id: user.id },
    data: { email_verified_at: new Date(), otp_code: null, otp_expires_at: null },
  })

  const token = await createToken(verified.id)
  res.status(200).json({ data: { user: formatUser(verified), token } })
}

export default withRateLimit('auth', 10, handler)
