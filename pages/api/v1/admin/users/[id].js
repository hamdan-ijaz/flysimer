import { prisma } from '../../../../../lib/db.js'
import { withAdmin } from '../../../../../lib/auth/withAuth.js'
import { sendData, sendError } from '../../../../../lib/api/serialize.js'
import { formatUser } from '../../../../../lib/auth/user.js'

export default withAdmin(async (req, res) => {
  if (req.method !== 'GET') return sendError(res, 405, 'Method not allowed')

  const id = BigInt(Number(req.query.id) || 0)
  const user = await prisma.users.findUnique({ where: { id } })
  if (!user) return sendError(res, 404, 'Not found')

  const orders = await prisma.orders.findMany({
    where: { user_id: id },
    orderBy: { created_at: 'desc' },
    include: { packages: true },
  })

  sendData(res, {
    ...formatUser(user),
    email_verified_at: user.email_verified_at,
    created_at: user.created_at,
    orders: orders.map((o) => ({ ...o, package: o.packages })),
  })
})
