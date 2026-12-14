import { prisma } from '../../../../../lib/db.js'
import { sendData, sendError } from '../../../../../lib/api/serialize.js'
import { slugify } from '../../../../../lib/api/mappers.js'

// Same in-memory slugify-and-filter approach as Laravel's RegionController -
// there's no real slug column to index/filter on at the DB level.
export default async function handler(req, res) {
  if (req.method !== 'GET') return sendError(res, 405, 'Method not allowed')

  const { slug } = req.query
  const packages = await prisma.packages.findMany({
    where: { is_active: true, region: { not: null } },
  })

  sendData(res, packages.filter((p) => slugify(p.region) === slug))
}
