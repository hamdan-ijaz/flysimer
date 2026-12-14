import crypto from 'crypto'
import { prisma } from '../db.js'
import { hashPassword } from './password.js'
import { sendMail } from '../mail/send.js'

export async function issueOtp(user) {
  const otp = String(crypto.randomInt(100000, 1000000)) // inclusive 100000-999999, matches PHP's random_int(100000, 999999)
  const otpHash = await hashPassword(otp)
  const expiresAt = new Date(Date.now() + 10 * 60 * 1000)

  await prisma.users.update({
    where: { id: user.id },
    data: { otp_code: otpHash, otp_expires_at: expiresAt },
  })

  await sendMail({
    to: user.email,
    subject: `${otp} is your FLYSIMER verification code`,
    text: `Hi ${user.name},\n\nYour FLYSIMER verification code is: ${otp}\n\nThis code expires in 10 minutes.`,
  })
}
