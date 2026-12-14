import { prisma } from '../../../../lib/db.js'
import { sendError } from '../../../../lib/api/serialize.js'
import { withAuth } from '../../../../lib/auth/withAuth.js'

export default withAuth(async (req, res) => {
  if (req.method !== 'POST') return sendError(res, 405, 'Method not allowed')

  // Deletes only the current token, not every token for this user.
  await prisma.personal_access_tokens.delete({ where: { id: req.tokenId } }).catch(() => {})

  res.status(200).json({ data: { success: true } })
})
