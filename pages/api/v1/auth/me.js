import { sendError } from '../../../../lib/api/serialize.js'
import { withAuth } from '../../../../lib/auth/withAuth.js'
import { formatUser } from '../../../../lib/auth/user.js'

export default withAuth(async (req, res) => {
  if (req.method !== 'GET') return sendError(res, 405, 'Method not allowed')
  res.status(200).json({ data: formatUser(req.user) })
})
