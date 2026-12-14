import { verifyToken } from './token.js'

export function withAuth(handler) {
  return async (req, res) => {
    const header = req.headers.authorization || ''
    const token = header.startsWith('Bearer ') ? header.slice(7) : null
    const result = await verifyToken(token)
    if (!result) return res.status(401).json({ message: 'Unauthenticated.' })

    req.user = result.user
    req.tokenId = result.tokenId
    return handler(req, res)
  }
}

export function withAdmin(handler) {
  return withAuth((req, res) => {
    if (!req.user.is_admin) return res.status(403).json({ message: 'Admin access required.' })
    return handler(req, res)
  })
}
