// Prisma returns BigInt ids and Date objects, neither of which JSON.stringify
// (and therefore res.json) can serialize directly - BigInt throws, Date would
// otherwise serialize fine but we normalize to match Laravel's ISO-string shape.
export function toJsonSafe(value) {
  if (value === null || value === undefined) return value
  if (typeof value === 'bigint') return Number(value)
  if (value instanceof Date) return value.toISOString()
  if (Array.isArray(value)) return value.map(toJsonSafe)
  if (typeof value === 'object') {
    const out = {}
    for (const [key, val] of Object.entries(value)) out[key] = toJsonSafe(val)
    return out
  }
  return value
}

export function sendData(res, data, status = 200) {
  res.status(status).json({ data: toJsonSafe(data) })
}

export function sendError(res, status, message) {
  res.status(status).json({ error: message })
}

// countries.gallery_images and webhook_logs.payload are stored as JSON text
// in a LONGTEXT column (this DB's `json` columns introspect as LongText, not
// Prisma's native Json type) - parse defensively since not every row is
// guaranteed to hold valid JSON.
export function parseJsonColumn(raw) {
  if (!raw) return null
  try {
    return JSON.parse(raw)
  } catch {
    return null
  }
}
