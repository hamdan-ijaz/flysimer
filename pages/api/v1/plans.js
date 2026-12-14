import { prisma } from '../../../lib/db.js'
import { sendData, sendError } from '../../../lib/api/serialize.js'

export default async function handler(req, res) {
  if (req.method !== 'GET') return sendError(res, 405, 'Method not allowed')

  const tab = req.query.tab || 'popular'
  let where = { is_active: true }

  if (tab === 'regional') {
    where = { ...where, type: 'regional' }
  } else if (tab === 'global') {
    where = { ...where, type: 'global' }
  } else if (tab === 'unlimited') {
    where = { ...where, name: { contains: 'Unlimited' } }
  } else {
    // "Popular" = admin-curated (is_featured) when available, otherwise the
    // cheapest regional/global packages so the tab is never empty pre-curation.
    const hasFeatured = await prisma.packages.findFirst({ where: { is_active: true, is_featured: true } })
    where = hasFeatured ? { ...where, is_featured: true } : { ...where, type: { in: ['regional', 'global'] } }
  }

  const packages = await prisma.packages.findMany({
    where,
    orderBy: { retail_price_cents: 'asc' },
    take: 12,
  })

  sendData(res, packages)
}
