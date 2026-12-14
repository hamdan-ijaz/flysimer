import { prisma } from '../../../../../lib/db.js'
import { withAdmin } from '../../../../../lib/auth/withAuth.js'
import { sendData, sendError } from '../../../../../lib/api/serialize.js'
import { parseMultipart, first, saveUploadedImage } from '../../../../../lib/upload.js'

export const config = { api: { bodyParser: false } }

function slugifyTitle(title) {
  return title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

async function uniqueSlug(title) {
  const base = slugifyTitle(title)
  let slug = base
  let i = 1
  // eslint-disable-next-line no-await-in-loop
  while (await prisma.blog_posts.findUnique({ where: { slug } })) {
    i += 1
    slug = `${base}-${i}`
  }
  return slug
}

export default withAdmin(async (req, res) => {
  if (req.method === 'GET') {
    const posts = await prisma.blog_posts.findMany({ orderBy: { created_at: 'desc' } })
    return sendData(res, posts)
  }

  if (req.method === 'POST') {
    const { fields, files } = await parseMultipart(req)
    const title = first(fields.title)

    const data = {
      title,
      category: first(fields.category),
      excerpt: first(fields.excerpt) || null,
      content: first(fields.content),
      author_name: first(fields.author_name) || 'FLYSIMER Team',
      status: first(fields.status),
      published_at: first(fields.published_at) ? new Date(first(fields.published_at)) : null,
      seo_title: first(fields.seo_title) || null,
      seo_description: first(fields.seo_description) || null,
      slug: await uniqueSlug(title),
      created_at: new Date(),
      updated_at: new Date(),
    }

    const imageFile = first(files.image)
    if (imageFile) data.featured_image = await saveUploadedImage(imageFile)

    const post = await prisma.blog_posts.create({ data })
    return sendData(res, post, 201)
  }

  return sendError(res, 405, 'Method not allowed')
})
