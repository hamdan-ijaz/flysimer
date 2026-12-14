import { prisma } from '../../../../../lib/db.js'
import { withAdmin } from '../../../../../lib/auth/withAuth.js'
import { sendData, sendError } from '../../../../../lib/api/serialize.js'

export default withAdmin(async (req, res) => {
  if (req.method !== 'GET') return sendError(res, 405, 'Method not allowed')

  const where = {}
  if (req.query.country_code) where.country_code = String(req.query.country_code).toUpperCase()
  if (req.query.type) where.type = req.query.type

  const packages = await prisma.packages.findMany({
    where,
    orderBy: [{ country_code: 'asc' }, { retail_price_cents: 'asc' }],
    take: 500,
  })
  sendData(res, packages)
})
