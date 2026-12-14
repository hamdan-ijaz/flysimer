import { prisma } from '../../../../lib/db.js'
import { sendError } from '../../../../lib/api/serialize.js'
import { createToken } from '../../../../lib/auth/token.js'
import { formatUser } from '../../../../lib/auth/user.js'
import { withRateLimit } from '../../../../lib/rateLimit.js'

// "Sign in with Google" posts a signed JWT credential straight to the
// frontend. Verified the same way the live Laravel backend does it: a single
// call to Google's tokeninfo REST endpoint (not local JWKS verification).
async function handler(req, res) {
  if (req.method !== 'POST') return sendError(res, 405, 'Method not allowed')
  const { credential } = req.body || {}

  if (!credential) {
    return res.status(422).json({ message: 'The given data was invalid.', errors: { credential: ['required'] } })
  }

  const verifyRes = await fetch(`https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(credential)}`)
  if (!verifyRes.ok) {
    return res.status(422).json({
      message: 'The given data was invalid.',
      errors: { credential: ['Could not verify this Google sign-in. Please try again.'] },
    })
  }

  const payload = await verifyRes.json()
  const clientId = process.env.GOOGLE_CLIENT_ID

  if (!payload.sub || !payload.email || payload.aud !== clientId) {
    return res.status(422).json({
      message: 'The given data was invalid.',
      errors: { credential: ['This Google sign-in could not be verified.'] },
    })
  }

  let user = await prisma.users.findFirst({ where: { provider_id: payload.sub } })

  if (!user) {
    // Google already verified this email, so an existing email/password
    // account with the same address is linked rather than blocked.
    user = await prisma.users.findUnique({ where: { email: String(payload.email).toLowerCase() } })

    if (user) {
      user = await prisma.users.update({
        where: { id: user.id },
        data: { provider_id: payload.sub, email_verified_at: user.email_verified_at ?? new Date() },
      })
    } else {
      user = await prisma.users.create({
        data: {
          name: payload.name || String(payload.email).split('@')[0],
          email: String(payload.email).toLowerCase(),
          password: null,
          provider: 'google',
          provider_id: payload.sub,
          created_at: new Date(),
          updated_at: new Date(),
        },
      })
      user = await prisma.users.update({ where: { id: user.id }, data: { email_verified_at: new Date() } })
    }
  }

  // Keep name/photo in sync with the Google account on every sign-in.
  const refreshed = {}
  if (payload.name && user.name !== payload.name) refreshed.name = payload.name
  if (payload.picture && user.avatar_url !== payload.picture) refreshed.avatar_url = payload.picture
  if (Object.keys(refreshed).length) {
    user = await prisma.users.update({ where: { id: user.id }, data: refreshed })
  }

  const token = await createToken(user.id)
  // Unlike the live Laravel endpoint (which omits is_admin here - a known,
  // pre-existing minor bug), this response includes it for parity with
  // every other auth endpoint's user shape.
  res.status(200).json({ data: { user: formatUser(user), token } })
}

export default withRateLimit('auth', 10, handler)
