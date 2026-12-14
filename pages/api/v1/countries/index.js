import { prisma } from '../../../../lib/db.js'
import { sendData, sendError, parseJsonColumn } from '../../../../lib/api/serialize.js'

// Sparse field selection (no seo_*/timestamps) - this list is fetched on
// nearly every page (homepage, /countries, country detail's "similar
// destinations", /global, /regional), so trimming the payload matters.
export default async function handler(req, res) {
  if (req.method !== 'GET') return sendError(res, 405, 'Method not allowed')

  const countries = await prisma.countries.findMany({
    where: { is_active: true },
    orderBy: [{ sort_order: 'asc' }, { name: 'asc' }],
    select: {
      id: true,
      code: true,
      name: true,
      region: true,
      flag_emoji: true,
      starting_price_cents: true,
      package_count: true,
      is_active: true,
      sort_order: true,
      gallery_images: true,
    },
  })

  sendData(res, countries.map((c) => ({ ...c, gallery_images: parseJsonColumn(c.gallery_images) })))
}
