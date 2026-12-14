import { prisma } from '../../../../../lib/db.js'
import { withAdmin } from '../../../../../lib/auth/withAuth.js'
import { sendData, sendError } from '../../../../../lib/api/serialize.js'

export default withAdmin(async (req, res) => {
  if (req.method !== 'GET') return sendError(res, 405, 'Method not allowed')
  const pages = await prisma.content_pages.findMany({ orderBy: { slug: 'asc' } })
  sendData(res, pages)
})
