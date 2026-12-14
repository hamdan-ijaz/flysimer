import { prisma } from '../../../../../lib/db.js'
import { withAdmin } from '../../../../../lib/auth/withAuth.js'
import { sendData, sendError, parseJsonColumn } from '../../../../../lib/api/serialize.js'

export default withAdmin(async (req, res) => {
  const id = Number(req.query.id)
  if (!Number.isFinite(id)) return sendError(res, 404, 'Not found')

  if (req.method === 'GET') {
    const country = await prisma.countries.findUnique({ where: { id } })
    if (!country) return sendError(res, 404, 'Not found')
    return sendData(res, { ...country, gallery_images: parseJsonColumn(country.gallery_images) })
  }

  if (req.method === 'PUT') {
    const country = await prisma.countries.findUnique({ where: { id } })
    if (!country) return sendError(res, 404, 'Not found')

    // sort-order/is_active/SEO fields are hand-managed; package_count and
    // starting_price_cents stay sync-owned (not accepted here at all).
    const { name, region, flag_emoji, sort_order, is_active, seo_title, seo_description, seo_content } = req.body || {}
    const updated = await prisma.countries.update({
      where: { id },
      data: {
        ...(name !== undefined ? { name } : {}),
        ...(region !== undefined ? { region: region || null } : {}),
        ...(flag_emoji !== undefined ? { flag_emoji: flag_emoji || null } : {}),
        ...(sort_order !== undefined ? { sort_order } : {}),
        ...(is_active !== undefined ? { is_active } : {}),
        ...(seo_title !== undefined ? { seo_title: seo_title || null } : {}),
        ...(seo_description !== undefined ? { seo_description: seo_description || null } : {}),
        ...(seo_content !== undefined ? { seo_content: seo_content || null } : {}),
        updated_at: new Date(),
      },
    })
    return sendData(res, { ...updated, gallery_images: parseJsonColumn(updated.gallery_images) })
  }

  return sendError(res, 405, 'Method not allowed')
})
