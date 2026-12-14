import { prisma } from '../../../../../lib/db.js'
import { withAdmin } from '../../../../../lib/auth/withAuth.js'
import { sendError, toJsonSafe } from '../../../../../lib/api/serialize.js'

const PER_PAGE = 30

export default withAdmin(async (req, res) => {
  if (req.method !== 'GET') return sendError(res, 405, 'Method not allowed')

  const page = Math.max(1, Number(req.query.page) || 1)
  const search = req.query.q
  const where = search
    ? {
        OR: [
          { order_number: { contains: search } },
          { customer_email: { contains: search } },
        ],
      }
    : {}

  const [total, rows] = await Promise.all([
    prisma.orders.count({ where }),
    prisma.orders.findMany({
      where,
      include: { packages: true },
      orderBy: { created_at: 'desc' },
      skip: (page - 1) * PER_PAGE,
      take: PER_PAGE,
    }),
  ])

  res.status(200).json({
    data: toJsonSafe({
      current_page: page,
      data: rows.map((o) => ({ ...o, package: o.packages })),
      last_page: Math.max(1, Math.ceil(total / PER_PAGE)),
      total,
    }),
  })
})
