import { prisma } from '../../../../../lib/db.js'
import { withAdmin } from '../../../../../lib/auth/withAuth.js'
import { sendData, sendError } from '../../../../../lib/api/serialize.js'

export default withAdmin(async (req, res) => {
  if (req.method !== 'GET') return sendError(res, 405, 'Method not allowed')

  const rows = await prisma.blog_posts.findMany({
    distinct: ['category'],
    select: { category: true },
    orderBy: { category: 'asc' },
  })

  sendData(res, rows.map((r) => r.category))
})
