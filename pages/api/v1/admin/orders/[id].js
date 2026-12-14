import { prisma } from '../../../../../lib/db.js'
import { withAdmin } from '../../../../../lib/auth/withAuth.js'
import { sendData, sendError } from '../../../../../lib/api/serialize.js'

export default withAdmin(async (req, res) => {
  if (req.method !== 'GET') return sendError(res, 405, 'Method not allowed')

  const id = Number(req.query.id)
  if (!Number.isFinite(id)) return sendError(res, 404, 'Not found')

  const order = await prisma.orders.findUnique({
    where: { id },
    include: { packages: true, users: true },
  })
  if (!order) return sendError(res, 404, 'Not found')

  sendData(res, { ...order, package: order.packages, user: order.users })
})
