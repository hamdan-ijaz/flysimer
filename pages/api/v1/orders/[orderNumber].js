import { prisma } from '../../../../lib/db.js'
import { sendData, sendError } from '../../../../lib/api/serialize.js'
import { withRateLimit } from '../../../../lib/rateLimit.js'

const ORDER_NUMBER_PATTERN = /^FS-[A-Z0-9]{8}$/
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

async function handler(req, res) {
  if (req.method !== 'GET') return sendError(res, 405, 'Method not allowed')

  const { orderNumber } = req.query
  const email = typeof req.query.email === 'string' ? req.query.email.trim() : ''

  if (!email || !EMAIL_PATTERN.test(email) || email.length > 254) {
    return sendError(res, 422, 'A valid email is required')
  }
  if (!ORDER_NUMBER_PATTERN.test(orderNumber)) return sendError(res, 404, 'Not found')

  const order = await prisma.orders.findFirst({
    where: { order_number: orderNumber, customer_email: email.toLowerCase() },
    include: { packages: true },
  })
  if (!order) return sendError(res, 404, 'Not found')

  sendData(res, { ...order, package: order.packages })
}

export default withRateLimit('order-lookup', 20, handler)
