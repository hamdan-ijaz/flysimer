import { prisma } from '../../../../../lib/db.js'
import { withAdmin } from '../../../../../lib/auth/withAuth.js'
import { sendError, toJsonSafe, parseJsonColumn } from '../../../../../lib/api/serialize.js'

const PER_PAGE = 30

export default withAdmin(async (req, res) => {
  if (req.method !== 'GET') return sendError(res, 405, 'Method not allowed')

  const page = Math.max(1, Number(req.query.page) || 1)
  const where = {}
  if (req.query.source) where.source = req.query.source
  if (req.query.signature_verified !== undefined) where.signature_verified = req.query.signature_verified === '1'
  if (req.query.processed !== undefined) where.processed = req.query.processed === '1'

  const [total, rows] = await Promise.all([
    prisma.webhook_logs.count({ where }),
    prisma.webhook_logs.findMany({
      where,
      orderBy: { created_at: 'desc' },
      skip: (page - 1) * PER_PAGE,
      take: PER_PAGE,
      select: { id: true, source: true, event_type: true, signature_verified: true, processed: true, created_at: true },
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
