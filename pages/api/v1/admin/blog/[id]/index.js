import { prisma } from '../../../../../../lib/db.js'
import { withAdmin } from '../../../../../../lib/auth/withAuth.js'
import { sendData, sendError } from '../../../../../../lib/api/serialize.js'
import { parseMultipart, first, saveUploadedImage, deleteUploadedImage } from '../../../../../../lib/upload.js'

export const config = { api: { bodyParser: false } }

export default withAdmin(async (req, res) => {
  const id = Number(req.query.id)
  if (!Number.isFinite(id)) return sendError(res, 404, 'Not found')

  if (req.method === 'GET') {
    const post = await prisma.blog_posts.findUnique({ where: { id } })
    if (!post) return sendError(res, 404, 'Not found')
    return sendData(res, post)
  }

  if (req.method === 'DELETE') {
    const post = await prisma.blog_posts.findUnique({ where: { id } })
    if (!post) return sendError(res, 404, 'Not found')
    await deleteUploadedImage(post.featured_image)
    await prisma.blog_posts.delete({ where: { id } })
    return sendData(res, { success: true })
  }

  if (req.method === 'POST') {
    // POST + _method=PUT (multipart file uploads can't be sent as a real PUT
    // from the browser) - the frontend's AdminApi.blogUpdate always POSTs here.
    const post = await prisma.blog_posts.findUnique({ where: { id } })
    if (!post) return sendError(res, 404, 'Not found')

    const { fields, files } = await parseMultipart(req)

    const data = {
      title: first(fields.title),
      category: first(fields.category),
      excerpt: first(fields.excerpt) || null,
      content: first(fields.content),
      author_name: first(fields.author_name) || 'FLYSIMER Team',
      status: first(fields.status),
      published_at: first(fields.published_at) ? new Date(first(fields.published_at)) : null,
      seo_title: first(fields.seo_title) || null,
      seo_description: first(fields.seo_description) || null,
      updated_at: new Date(),
    }

    const imageFile = first(files.image)
    if (imageFile) {
      await deleteUploadedImage(post.featured_image)
      data.featured_image = await saveUploadedImage(imageFile)
    }

    const updated = await prisma.blog_posts.update({ where: { id }, data })
    return sendData(res, updated)
  }

  return sendError(res, 405, 'Method not allowed')
})
