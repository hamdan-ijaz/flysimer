import { prisma } from '../../../../../lib/db.js'
import { withAdmin } from '../../../../../lib/auth/withAuth.js'
import { sendError, toJsonSafe } from '../../../../../lib/api/serialize.js'

const PER_PAGE = 30

export default withAdmin(async (req, res) => {
  if (req.method !== 'GET') return sendError(res, 405, 'Method not allowed')

  const page = Math.max(1, Number(req.query.page) || 1)
  const [total, rows] = await Promise.all([
    prisma.contact_messages.count(),
    prisma.contact_messages.findMany({
      orderBy: { created_at: 'desc' },
      skip: (page - 1) * PER_PAGE,
      take: PER_PAGE,
    }),
  ])

  // Shape matches Laravel's paginate() envelope closely enough for the
  // existing admin UI (which only reads .data.data) without a full port of
  // every pagination-metadata field.
  res.status(200).json({
    data: toJsonSafe({
      current_page: page,
      data: rows,
      last_page: Math.max(1, Math.ceil(total / PER_PAGE)),
      total,
    }),
  })
})
