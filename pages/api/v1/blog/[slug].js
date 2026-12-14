import { prisma } from '../../../../lib/db.js'
import { sendData, sendError } from '../../../../lib/api/serialize.js'

export default async function handler(req, res) {
  if (req.method !== 'GET') return sendError(res, 405, 'Method not allowed')

  const { slug } = req.query
  const post = await prisma.blog_posts.findFirst({
    where: { slug, status: 'published', published_at: { lte: new Date() } },
  })
  if (!post) return sendError(res, 404, 'Not found')

  sendData(res, { ...post, featured_image_url: post.featured_image ? `/uploads/${post.featured_image}` : null })
}
