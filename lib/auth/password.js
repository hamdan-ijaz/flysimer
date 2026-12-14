import bcrypt from 'bcryptjs'

// Cost 12 matches Laravel's BCRYPT_ROUNDS=12 - bcryptjs produces/verifies
// byte-identical hashes to PHP's password_hash/Hash::make, including the
// $2y$ prefix PHP uses (bcryptjs treats $2y$ the same as $2a$/$2b$).
const ROUNDS = 12

export function hashPassword(plain) {
  return bcrypt.hash(plain, ROUNDS)
}

export function verifyPassword(plain, hash) {
  if (!hash) return Promise.resolve(false)
  return bcrypt.compare(plain, hash)
}
