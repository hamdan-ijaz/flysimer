import { prisma } from '../../../../../lib/db.js'
import { verifyTotp } from '../../../../../lib/auth/totp.js'
import { createToken } from '../../../../../lib/auth/token.js'
import { verifyChallenge } from '../../../../../lib/auth/adminChallenge.js'
import { formatUser } from '../../../../../lib/auth/user.js'
import { sendData, sendError } from '../../../../../lib/api/serialize.js'
import { withRateLimit } from '../../../../../lib/rateLimit.js'

async function handler(req, res) {
  if (req.method !== 'POST') return sendError(res, 405, 'Method not allowed')

  const userId = verifyChallenge(req.body?.challenge)
  if (!userId) return sendError(res, 401, 'Session expired, please log in again')

  const user = await prisma.users.findUnique({ where: { id: BigInt(userId) } })
  if (!user || !user.is_admin || !user.two_factor_enabled || !user.two_factor_secret) {
    return sendError(res, 401, 'Invalid request')
  }

  if (!verifyTotp(user.two_factor_secret, req.body?.code)) {
    return sendError(res, 401, 'Invalid code')
  }

  const token = await createToken(user.id)
  sendData(res, { token, user: formatUser(user) })
}

export default withRateLimit('auth', 10, handler)
