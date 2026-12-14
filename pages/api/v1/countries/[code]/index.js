import { prisma } from '../../../../../lib/db.js'
import { sendData, sendError, parseJsonColumn } from '../../../../../lib/api/serialize.js'

export default async function handler(req, res) {
  if (req.method !== 'GET') return sendError(res, 405, 'Method not allowed')

  const { code } = req.query
  const country = await prisma.countries.findFirst({
    where: { code: String(code).toUpperCase(), is_active: true },
    include: { packages: { where: { is_active: true } } },
  })

  if (!country) return sendError(res, 404, 'Not found')

  sendData(res, { ...country, gallery_images: parseJsonColumn(country.gallery_images) })
}
