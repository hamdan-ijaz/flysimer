import { prisma } from '../../../../../lib/db.js'
import { sendData, sendError } from '../../../../../lib/api/serialize.js'

export default async function handler(req, res) {
  if (req.method !== 'GET') return sendError(res, 405, 'Method not allowed')

  const { type } = req.query
  if (!['regional', 'global'].includes(type)) return sendError(res, 404, 'Not found')

  const packages = await prisma.packages.findMany({
    where: { is_active: true, type },
    orderBy: { retail_price_cents: 'asc' },
  })

  sendData(res, packages)
}
