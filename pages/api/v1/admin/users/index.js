import { prisma } from '../../../../../lib/db.js'
import { withAdmin } from '../../../../../lib/auth/withAuth.js'
import { sendError, toJsonSafe } from '../../../../../lib/api/serialize.js'

const PER_PAGE = 30

export default withAdmin(async (req, res) => {
  if (req.method !== 'GET') return sendError(res, 405, 'Method not allowed')

  const page = Math.max(1, Number(req.query.page) || 1)
  const search = req.query.q
  const where = search
    ? { OR: [{ name: { contains: search } }, { email: { contains: search } }] }
    : {}

  const [total, rows] = await Promise.all([
    prisma.users.count({ where }),
    prisma.users.findMany({
      where,
      orderBy: { id: 'desc' },
      skip: (page - 1) * PER_PAGE,
      take: PER_PAGE,
      select: {
        id: true, name: true, email: true, provider: true, is_admin: true,
        email_verified_at: true, created_at: true,
      },
    }),
  ])

  res.status(200).json({
    data: toJsonSafe({
      current_page: page,
      data: rows,
      last_page: Math.max(1, Math.ceil(total / PER_PAGE)),
      total,
    }),
  })
})
