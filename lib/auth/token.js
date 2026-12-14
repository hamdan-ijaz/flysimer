import crypto from 'crypto'
import { prisma } from '../db.js'

// Laravel Sanctum's token format: the client holds "{id}|{40-char-entropy}",
// the DB only ever stores sha256(entropy) in the `token` column. Replicating
// this exactly (rather than issuing our own scheme) means every token a live
// user already has keeps working with zero forced re-login.
const TOKENABLE_TYPE = 'App\\Models\\User'
const ENTROPY_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'

function randomEntropy(length = 40) {
  const bytes = crypto.randomBytes(length)
  let out = ''
  for (let i = 0; i < length; i++) out += ENTROPY_CHARS[bytes[i] % ENTROPY_CHARS.length]
  return out
}

function sha256Hex(value) {
  return crypto.createHash('sha256').update(value).digest('hex')
}

export async function createToken(userId, name = 'web') {
  const entropy = randomEntropy(40)
  const row = await prisma.personal_access_tokens.create({
    data: {
      tokenable_type: TOKENABLE_TYPE,
      tokenable_id: userId,
      name,
      token: sha256Hex(entropy),
      abilities: JSON.stringify(['*']),
      created_at: new Date(),
      updated_at: new Date(),
    },
  })
  return `${row.id}|${entropy}`
}

// Returns { user, tokenId } on success, null on any failure - every failure
// mode (malformed token, unknown id, hash mismatch, wrong tokenable_type,
// expired, user missing) is treated identically to avoid leaking which part
// failed.
export async function verifyToken(bearerToken) {
  if (!bearerToken) return null

  const sepIndex = bearerToken.indexOf('|')
  if (sepIndex === -1) return null

  const idPart = bearerToken.slice(0, sepIndex)
  const entropy = bearerToken.slice(sepIndex + 1)
  if (!/^\d+$/.test(idPart) || !entropy) return null

  const tokenId = BigInt(idPart)
  const row = await prisma.personal_access_tokens.findUnique({ where: { id: tokenId } })
  if (!row || row.tokenable_type !== TOKENABLE_TYPE) return null
  if (row.expires_at && row.expires_at < new Date()) return null

  const expected = Buffer.from(row.token, 'utf8')
  const actual = Buffer.from(sha256Hex(entropy), 'utf8')
  if (expected.length !== actual.length || !crypto.timingSafeEqual(expected, actual)) return null

  const user = await prisma.users.findUnique({ where: { id: row.tokenable_id } })
  if (!user) return null

  // Best-effort parity with Sanctum's automatic last_used_at touch - never
  // block the request on this.
  prisma.personal_access_tokens
    .update({ where: { id: tokenId }, data: { last_used_at: new Date() } })
    .catch(() => {})

  return { user, tokenId }
}
