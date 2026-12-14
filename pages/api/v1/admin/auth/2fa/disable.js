import { withAdmin } from '../../../../../../lib/auth/withAuth.js'
import { prisma } from '../../../../../../lib/db.js'
import { verifyPassword } from '../../../../../../lib/auth/password.js'
import { sendData, sendError } from '../../../../../../lib/api/serialize.js'

export default withAdmin(async (req, res) => {
  if (req.method !== 'POST') return sendError(res, 405, 'Method not allowed')

  const user = await prisma.users.findUnique({ where: { id: req.user.id } })
  if (!(await verifyPassword(req.body?.password, user.password))) {
    return sendError(res, 401, 'Incorrect password')
  }

  await prisma.users.update({
    where: { id: user.id },
    data: { two_factor_enabled: false, two_factor_secret: null },
  })
  sendData(res, { enabled: false })
})
