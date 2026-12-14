// Standalone PM2 process (fork mode, 1 instance - see ecosystem.config.js)
// that polls for paid-but-unprovisioned orders and provisions them. Kept as
// a single consumer on purpose: with only one process ever polling, an
// in-process flag is enough to stop overlapping ticks, no DB-level "claim"
// row needed (the Paddle webhook's atomic payment_status update already
// guards against the only real cross-process race - two webhook deliveries
// landing at once - see pages/api/v1/webhooks/paddle.js).
import { prisma } from '../lib/db.js'
import { provisionOrder } from '../lib/esim/provisionOrder.js'

const POLL_MS = 3000
const BATCH_SIZE = 10

let ticking = false

async function tick() {
  if (ticking) return
  ticking = true
  try {
    const pending = await prisma.orders.findMany({
      where: { payment_status: 'paid', provisioning_status: 'pending' },
      orderBy: { paid_at: 'asc' },
      take: BATCH_SIZE,
    })

    for (const order of pending) {
      try {
        await provisionOrder(order.id)
        console.log(`[order-worker] provisioned ${order.order_number}`)
      } catch (err) {
        console.error(`[order-worker] failed ${order.order_number}:`, err.message)
      }
    }
  } catch (err) {
    console.error('[order-worker] poll error:', err.message)
  } finally {
    ticking = false
  }
}

console.log(`[order-worker] starting, polling every ${POLL_MS}ms`)
setInterval(tick, POLL_MS)
tick()
