import { withAdmin } from '../../../../../../lib/auth/withAuth.js'
import { prisma } from '../../../../../../lib/db.js'
import { verifyTotp } from '../../../../../../lib/auth/totp.js'
import { sendData, sendError } from '../../../../../../lib/api/serialize.js'

export default withAdmin(async (req, res) => {
  if (req.method !== 'POST') return sendError(res, 405, 'Method not allowed')

  const user = await prisma.users.findUnique({ where: { id: req.user.id } })
  if (!user.two_factor_secret) return sendError(res, 400, 'Start setup first')

  if (!verifyTotp(user.two_factor_secret, req.body?.code)) {
    return sendError(res, 401, 'Invalid code')
  }

  await prisma.users.update({ where: { id: user.id }, data: { two_factor_enabled: true } })
  sendData(res, { enabled: true })
})
