import { prisma } from '../../../../lib/db.js'
import { sendData, sendError } from '../../../../lib/api/serialize.js'
import { slugify } from '../../../../lib/api/mappers.js'

// There is no `regions` table - region is just a nullable string column on
// `countries`/`packages`. Laravel derives this list via a DISTINCT pluck and
// slugifies each name in PHP at request time; replicated identically here so
// the slug a customer lands on always matches what this endpoint generates.
export default async function handler(req, res) {
  if (req.method !== 'GET') return sendError(res, 405, 'Method not allowed')

  const rows = await prisma.countries.findMany({
    where: { is_active: true, region: { not: null } },
    select: { region: true },
    distinct: ['region'],
  })

  const regions = rows
    .map((r) => r.region)
    .filter(Boolean)
    .map((name) => ({ name, slug: slugify(name) }))

  sendData(res, regions)
}
