import { prisma } from '../../../../lib/db.js'
import { sendData, sendError } from '../../../../lib/api/serialize.js'

export default async function handler(req, res) {
  if (req.method !== 'GET') return sendError(res, 405, 'Method not allowed')

  const where = {
    status: 'published',
    published_at: { lte: new Date() },
  }
  if (req.query.category) where.category = req.query.category

  const posts = await prisma.blog_posts.findMany({
    where,
    orderBy: { published_at: 'desc' },
    select: {
      id: true,
      slug: true,
      title: true,
      category: true,
      excerpt: true,
      featured_image: true,
      author_name: true,
      published_at: true,
    },
  })

  sendData(res, posts.map((p) => ({ ...p, featured_image_url: featuredImageUrl(p.featured_image) })))
}

function featuredImageUrl(path) {
  return path ? `/uploads/${path}` : null
}
