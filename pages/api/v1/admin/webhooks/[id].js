import { prisma } from '../../../../../lib/db.js'
import { withAdmin } from '../../../../../lib/auth/withAuth.js'
import { sendData, sendError, parseJsonColumn } from '../../../../../lib/api/serialize.js'

export default withAdmin(async (req, res) => {
  if (req.method !== 'GET') return sendError(res, 405, 'Method not allowed')

  const id = Number(req.query.id)
  if (!Number.isFinite(id)) return sendError(res, 404, 'Not found')

  const log = await prisma.webhook_logs.findUnique({ where: { id } })
  if (!log) return sendError(res, 404, 'Not found')

  sendData(res, { ...log, payload: parseJsonColumn(log.payload) })
})
