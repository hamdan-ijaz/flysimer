import { prisma } from '../../../../lib/db.js'
import { withCronOrAdmin } from '../../../../lib/auth/withCronOrAdmin.js'
import { getWalletBalance } from '../../../../lib/esim/triposim.js'
import { sendMail } from '../../../../lib/mail/send.js'
import { sendError } from '../../../../lib/api/serialize.js'

const THRESHOLD_CENTS = Number(process.env.ESIM_LOW_BALANCE_THRESHOLD_CENTS || 5000)
const ADMIN_EMAIL = process.env.ESIM_ADMIN_NOTIFICATION_EMAIL || 'admin@flysimer.com'

export default withCronOrAdmin(async (req, res) => {
  if (req.method !== 'POST') return sendError(res, 405, 'Method not allowed')

  const balance = await getWalletBalance()
  const balanceCents = Math.round(balance * 100)

  // provider_wallets.provider has no DB-level unique constraint (mirrors the
  // live schema exactly), so this is a manual find-then-write rather than
  // Prisma's upsert(), which requires a unique/id field in `where`.
  const existing = await prisma.provider_wallets.findFirst({ where: { provider: 'triposim' } })
  if (existing) {
    await prisma.provider_wallets.update({
      where: { id: existing.id },
      data: { balance_cents: balanceCents, currency: 'USD', last_synced_at: new Date(), updated_at: new Date() },
    })
  } else {
    await prisma.provider_wallets.create({
      data: {
        provider: 'triposim',
        balance_cents: balanceCents,
        currency: 'USD',
        last_synced_at: new Date(),
        created_at: new Date(),
        updated_at: new Date(),
      },
    })
  }

  let alerted = false
  if (balanceCents < THRESHOLD_CENTS) {
    await sendMail({
      to: ADMIN_EMAIL,
      subject: 'FLYSIMER: low TripoSim wallet balance',
      text: `TripoSim wallet balance is low: $${balance} (threshold: $${THRESHOLD_CENTS / 100}).`,
    })
    alerted = true
  }

  res.status(200).json({ data: { balance_cents: balanceCents, alerted } })
})
