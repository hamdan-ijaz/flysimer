import { prisma } from '../db.js'
import { createOrder as createTripoSimOrder } from './triposim.js'
import { sendMail } from '../mail/send.js'

// Called by workers/order-worker.js, not inline from the Paddle webhook -
// TripoSim provisioning + email can take a few seconds, and the webhook
// handler needs to ack Paddle fast (it only does the atomic payment claim).
// The success page already polls every 3s expecting eventual consistency,
// so this hand-off is invisible to the customer.
export async function provisionOrder(orderId) {
  const order = await prisma.orders.findUnique({ where: { id: orderId }, include: { packages: true } })
  if (!order || order.payment_status !== 'paid' || order.provisioning_status !== 'pending') return

  let provisioned
  try {
    provisioned = await createTripoSimOrder(order.packages.triposim_id)
  } catch (err) {
    await prisma.orders.update({ where: { id: order.id }, data: { provisioning_status: 'failed' } })
    throw err
  }

  const fresh = await prisma.orders.update({
    where: { id: order.id },
    data: {
      triposim_order_id: provisioned.triposim_order_id,
      iccid: provisioned.iccid,
      qr_code_url: provisioned.qr_code_url,
      qr_code_raw: provisioned.qr_code_raw,
      activation_code: provisioned.activation_code,
      manual_smdp_address: provisioned.manual_smdp_address,
      provisioning_status: 'success',
      provisioned_at: new Date(),
    },
    include: { packages: true },
  })

  try {
    await sendMail({
      to: fresh.customer_email,
      subject: 'Your eSIM is ready',
      text: orderConfirmationText(fresh),
    })
    await prisma.orders.update({ where: { id: order.id }, data: { delivery_status: 'sent', delivered_at: new Date() } })
  } catch (err) {
    await prisma.orders.update({ where: { id: order.id }, data: { delivery_status: 'failed' } })
    console.error(err)
  }
}

function orderConfirmationText(order) {
  const lines = [
    `Your eSIM is ready — order ${order.order_number}`,
    `Package: ${order.packages?.name || ''}`,
    'Scan the QR code below in your phone\'s eSIM settings before you travel.',
  ]
  if (order.qr_code_url) lines.push(`QR code: ${order.qr_code_url}`)
  if (order.manual_smdp_address || order.activation_code) {
    lines.push("Can't scan the QR? Install manually:")
    if (order.manual_smdp_address) lines.push(`SM-DP+ address: ${order.manual_smdp_address}`)
    if (order.activation_code) lines.push(`Activation code: ${order.activation_code}`)
  }
  return lines.join('\n')
}
