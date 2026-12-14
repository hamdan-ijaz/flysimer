import crypto from 'crypto'
import { prisma } from '../../../../lib/db.js'
import { sendError } from '../../../../lib/api/serialize.js'
import { withRateLimit } from '../../../../lib/rateLimit.js'

// Need the exact raw bytes for HMAC verification - Next's default body
// parser would re-serialize the JSON and no longer match Paddle's signature.
export const config = { api: { bodyParser: false } }

async function readRawBody(req) {
  const chunks = []
  for await (const chunk of req) chunks.push(chunk)
  return Buffer.concat(chunks).toString('utf8')
}

function verifySignature(header, rawBody) {
  if (!header) return false
  const parts = {}
  for (const segment of header.split(';')) {
    const [key, value] = segment.split('=')
    if (key && value) parts[key.trim()] = value.trim()
  }
  if (!parts.ts || !parts.h1) return false

  const expected = crypto
    .createHmac('sha256', process.env.PADDLE_WEBHOOK_SECRET || '')
    .update(`${parts.ts}:${rawBody}`)
    .digest('hex')

  try {
    return crypto.timingSafeEqual(Buffer.from(expected, 'hex'), Buffer.from(parts.h1, 'hex'))
  } catch {
    return false
  }
}

async function handler(req, res) {
  if (req.method !== 'POST') return sendError(res, 405, 'Method not allowed')

  const rawBody = await readRawBody(req)
  const verified = verifySignature(req.headers['paddle-signature'], rawBody)

  let payload = {}
  try {
    payload = JSON.parse(rawBody)
  } catch {
    payload = {}
  }

  const log = await prisma.webhook_logs.create({
    data: {
      source: 'paddle',
      event_type: payload.event_type || 'unknown',
      payload: rawBody,
      signature_verified: verified,
      processed: false,
    },
  })

  if (!verified) return res.status(401).json({ error: 'Invalid signature' })

  if (payload.event_type === 'transaction.completed') {
    try {
      await fulfill(payload.data || {})
    } catch (err) {
      await prisma.webhook_logs.update({
        where: { id: log.id },
        data: { error_message: String(err?.message || err) },
      })
      console.error(err)
    }
  }

  await prisma.webhook_logs.update({ where: { id: log.id }, data: { processed: true } })

  res.status(200).json({ status: 'received' })
}

// Generous - Paddle retries webhooks on failure, so a burst of legitimate
// retries must never be mistaken for abuse.
export default withRateLimit('webhook', 120, handler)

async function fulfill(transaction) {
  const orderNumber = transaction.custom_data?.order_number || null
  const transactionId = transaction.id || null
  if (!orderNumber && !transactionId) return

  const order = await prisma.orders.findFirst({
    where: {
      OR: [orderNumber ? { order_number: orderNumber } : undefined, transactionId ? { paddle_transaction_id: transactionId } : undefined].filter(
        Boolean
      ),
    },
    include: { packages: true, users: true },
  })

  if (!order) return

  // Atomic claim via a conditional UPDATE, not a separate read-then-write -
  // Paddle retries webhooks on failure/timeout, and with 2 PM2 cluster
  // workers two retries can arrive and execute this function at the same
  // instant. A plain "if not already paid" check (read, then write) lets
  // both requests pass the check before either commits, so both would go on
  // to provision (and double-charge the TripoSim wallet for) the same
  // order. The WHERE clause makes MySQL's row lock do the exclusion: only
  // one concurrent UPDATE can ever flip a row from non-paid to paid, so
  // only one caller ever sees count === 1.
  //
  // Actual TripoSim provisioning + email happen asynchronously in
  // workers/order-worker.js (polling for payment_status=paid,
  // provisioning_status=pending) rather than inline here - that call can
  // take a few seconds, and this handler needs to ack Paddle fast.
  const claimed = await prisma.orders.updateMany({
    where: { id: order.id, payment_status: { not: 'paid' } },
    data: {
      payment_status: 'paid',
      paid_at: new Date(),
      paddle_customer_id: transaction.customer_id || order.paddle_customer_id,
    },
  })
  if (claimed.count === 0) return // already claimed by a concurrent or earlier delivery

  // Save the Paddle-assigned customer id on the account too, so their next
  // purchase can reuse it (see lib/paddleServer.js) and skip straight to the
  // payment step instead of asking for email/country again.
  if (transaction.customer_id && order.users && !order.users.paddle_customer_id) {
    await prisma.users.update({ where: { id: order.users.id }, data: { paddle_customer_id: transaction.customer_id } })
  }
}
