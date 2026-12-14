import { prisma } from '../../../../../lib/db.js'
import { withAdmin } from '../../../../../lib/auth/withAuth.js'
import { sendData, sendError } from '../../../../../lib/api/serialize.js'

export default withAdmin(async (req, res) => {
  if (req.method !== 'PUT') return sendError(res, 405, 'Method not allowed')

  const id = Number(req.query.id)
  if (!Number.isFinite(id)) return sendError(res, 404, 'Not found')

  const { title, content, seo_description } = req.body || {}
  if (!title || !content) {
    return res.status(422).json({
      message: 'The given data was invalid.',
      errors: {
        ...(title ? {} : { title: ['The title field is required.'] }),
        ...(content ? {} : { content: ['The content field is required.'] }),
      },
    })
  }

  const page = await prisma.content_pages.findUnique({ where: { id } })
  if (!page) return sendError(res, 404, 'Not found')

  const updated = await prisma.content_pages.update({
    where: { id },
    data: { title, content, seo_description: seo_description || null, updated_at: new Date() },
  })

  sendData(res, updated)
})
