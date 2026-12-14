import { withAdmin } from '../../../../../../lib/auth/withAuth.js'
import { prisma } from '../../../../../../lib/db.js'
import { generateSecret, otpauthUrl } from '../../../../../../lib/auth/totp.js'
import { sendData, sendError } from '../../../../../../lib/api/serialize.js'

export default withAdmin(async (req, res) => {
  if (req.method !== 'POST') return sendError(res, 405, 'Method not allowed')

  const secret = generateSecret()
  // Stored but left disabled until /confirm verifies a real code - otherwise
  // a half-finished setup (tab closed before scanning the QR) would silently
  // require 2FA on the next login with a secret the admin never saved.
  await prisma.users.update({
    where: { id: req.user.id },
    data: { two_factor_secret: secret, two_factor_enabled: false },
  })

  sendData(res, { secret, otpauth_url: otpauthUrl(secret, req.user.email) })
})
