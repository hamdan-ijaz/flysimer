import { prisma } from '../../../../../lib/db.js'
import { withAdmin } from '../../../../../lib/auth/withAuth.js'
import { sendData, sendError } from '../../../../../lib/api/serialize.js'

export default withAdmin(async (req, res) => {
  const id = Number(req.query.id)
  if (!Number.isFinite(id)) return sendError(res, 404, 'Not found')

  if (req.method === 'GET') {
    const pkg = await prisma.packages.findUnique({ where: { id } })
    if (!pkg) return sendError(res, 404, 'Not found')
    return sendData(res, pkg)
  }

  if (req.method === 'PUT') {
    const pkg = await prisma.packages.findUnique({ where: { id } })
    if (!pkg) return sendError(res, 404, 'Not found')

    // Everything else is sync-owned (TripoSim is the source of truth) - only
    // these four fields are ever hand-edited from the admin.
    const { retail_price_cents, paddle_price_id, is_active, is_featured } = req.body || {}
    const updated = await prisma.packages.update({
      where: { id },
      data: {
        ...(retail_price_cents !== undefined ? { retail_price_cents } : {}),
        ...(paddle_price_id !== undefined ? { paddle_price_id: paddle_price_id || null } : {}),
        ...(is_active !== undefined ? { is_active } : {}),
        ...(is_featured !== undefined ? { is_featured } : {}),
        updated_at: new Date(),
      },
    })
    return sendData(res, updated)
  }

  return sendError(res, 405, 'Method not allowed')
})
