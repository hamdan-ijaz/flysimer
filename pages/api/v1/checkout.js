import { prisma } from '../../../lib/db.js'
import { withAuth } from '../../../lib/auth/withAuth.js'
import { sendData, sendError } from '../../../lib/api/serialize.js'
import { createTransaction } from '../../../lib/paddleServer.js'
import { withRateLimit } from '../../../lib/rateLimit.js'

const WHATSAPP_PATTERN = /^\+?[0-9 \-()]{6,20}$/

async function generateOrderNumber() {
  let candidate
  do {
    candidate = 'FS-' + randomAlphaNumeric(8)
  } while (await prisma.orders.findUnique({ where: { order_number: candidate } }))
  return candidate
}

function randomAlphaNumeric(length) {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'
  let out = ''
  for (let i = 0; i < length; i++) out += chars[Math.floor(Math.random() * chars.length)]
  return out
}

export default withRateLimit('checkout', 10, withAuth(async (req, res) => {
  if (req.method !== 'POST') return sendError(res, 405, 'Method not allowed')

  const packageId = Number(req.body?.package_id)
  if (!Number.isFinite(packageId)) return sendError(res, 422, 'package_id is required')

  const whatsapp = typeof req.body?.customer_whatsapp === 'string' ? req.body.customer_whatsapp.trim() : ''
  if (whatsapp && !WHATSAPP_PATTERN.test(whatsapp)) {
    return sendError(res, 422, 'customer_whatsapp is invalid')
  }

  const user = req.user
  const pkg = await prisma.packages.findFirst({ where: { id: packageId, is_active: true } })
  if (!pkg) return sendError(res, 404, 'Not found')

  const order = await prisma.orders.create({
    data: {
      order_number: await generateOrderNumber(),
      customer_email: user.email,
      customer_name: user.name,
      customer_whatsapp: whatsapp || null,
      customer_country: pkg.country_code,
      user_id: user.id,
      package_id: pkg.id,
      country_code: pkg.country_code || 'GLOBAL',
      retail_price_cents: pkg.retail_price_cents,
      wholesale_price_cents: pkg.wholesale_price_cents,
      payment_status: 'pending',
      provisioning_status: 'pending',
      delivery_status: 'pending',
      created_at: new Date(),
      updated_at: new Date(),
    },
  })

  let transaction
  try {
    transaction = await createTransaction(
      pkg.name,
      pkg.retail_price_cents,
      order.customer_email,
      { order_number: order.order_number },
      user.paddle_customer_id || null
    )
  } catch (err) {
    // Paddle unreachable/erroring - don't leave a half-created order with no
    // way to ever be paid against.
    await prisma.orders.delete({ where: { id: order.id } })
    console.error(err)
    return sendError(res, 502, 'Could not start checkout. Please try again.')
  }

  await prisma.orders.update({
    where: { id: order.id },
    data: { paddle_transaction_id: transaction.id },
  })

  sendData(res, { order_number: order.order_number, transaction_id: transaction.id }, 201)
}))
