import { prisma } from '../../../../../lib/db.js'
import { withAdmin } from '../../../../../lib/auth/withAuth.js'
import { sendData, sendError } from '../../../../../lib/api/serialize.js'

export default withAdmin(async (req, res) => {
  if (req.method !== 'GET') return sendError(res, 405, 'Method not allowed')

  const wallet = await prisma.provider_wallets.findFirst({ where: { provider: 'triposim' } })
  sendData(res, wallet || { provider: 'triposim', balance_cents: null, last_synced_at: null })
})
