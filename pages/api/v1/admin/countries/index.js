import { prisma } from '../../../../../lib/db.js'
import { withAdmin } from '../../../../../lib/auth/withAuth.js'
import { sendData, sendError, parseJsonColumn } from '../../../../../lib/api/serialize.js'

export default withAdmin(async (req, res) => {
  if (req.method === 'GET') {
    const countries = await prisma.countries.findMany({ orderBy: [{ sort_order: 'asc' }, { name: 'asc' }] })
    return sendData(res, countries.map((c) => ({ ...c, gallery_images: parseJsonColumn(c.gallery_images) })))
  }

  if (req.method === 'POST') {
    const { code, name, region, flag_emoji, sort_order, is_active, seo_title, seo_description, seo_content } = req.body || {}
    if (!code || !name) {
      return res.status(422).json({
        message: 'The given data was invalid.',
        errors: {
          ...(code ? {} : { code: ['The code field is required.'] }),
          ...(name ? {} : { name: ['The name field is required.'] }),
        },
      })
    }

    const country = await prisma.countries.create({
      data: {
        code: String(code).toUpperCase(),
        name,
        region: region || null,
        flag_emoji: flag_emoji || null,
        sort_order: sort_order ?? 0,
        is_active: is_active ?? true,
        package_count: 0,
        seo_title: seo_title || null,
        seo_description: seo_description || null,
        seo_content: seo_content || null,
        created_at: new Date(),
        updated_at: new Date(),
      },
    })
    return sendData(res, country, 201)
  }

  return sendError(res, 405, 'Method not allowed')
})
