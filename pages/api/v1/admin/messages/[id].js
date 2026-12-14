import { prisma } from '../../../../../lib/db.js'
import { withAdmin } from '../../../../../lib/auth/withAuth.js'
import { sendData, sendError } from '../../../../../lib/api/serialize.js'

export default withAdmin(async (req, res) => {
  const id = Number(req.query.id)
  if (!Number.isFinite(id)) return sendError(res, 404, 'Not found')

  if (req.method === 'GET') {
    const msg = await prisma.contact_messages.findUnique({ where: { id } })
    if (!msg) return sendError(res, 404, 'Not found')
    if (!msg.is_read) {
      await prisma.contact_messages.update({ where: { id }, data: { is_read: true } })
      msg.is_read = true
    }
    return sendData(res, msg)
  }

  if (req.method === 'DELETE') {
    await prisma.contact_messages.delete({ where: { id } }).catch(() => {})
    return sendData(res, { success: true })
  }

  return sendError(res, 405, 'Method not allowed')
})
