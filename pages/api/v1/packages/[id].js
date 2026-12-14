import { prisma } from '../../../../lib/db.js'
import { sendData, sendError } from '../../../../lib/api/serialize.js'

export default async function handler(req, res) {
  if (req.method !== 'GET') return sendError(res, 405, 'Method not allowed')

  const id = Number(req.query.id)
  if (!Number.isFinite(id)) return sendError(res, 404, 'Not found')

  const pkg = await prisma.packages.findFirst({ where: { id, is_active: true } })
  if (!pkg) return sendError(res, 404, 'Not found')

  sendData(res, pkg)
}
