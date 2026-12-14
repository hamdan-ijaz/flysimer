import { prisma } from '../../../../lib/db.js'
import { sendData, sendError } from '../../../../lib/api/serialize.js'

export default async function handler(req, res) {
  if (req.method !== 'GET') return sendError(res, 405, 'Method not allowed')

  const { slug } = req.query
  const page = await prisma.content_pages.findFirst({ where: { slug } })
  if (!page) return sendError(res, 404, 'Not found')

  sendData(res, page)
}
