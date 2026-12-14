import { prisma } from '../../../../../lib/db.js'
import { sendData, sendError } from '../../../../../lib/api/serialize.js'

function toIntArray(value) {
  if (value === undefined) return null
  const arr = Array.isArray(value) ? value : String(value).split(',')
  return arr.map(Number).filter((n) => Number.isFinite(n))
}

export default async function handler(req, res) {
  if (req.method !== 'GET') return sendError(res, 405, 'Method not allowed')

  const { code } = req.query
  const country = await prisma.countries.findFirst({
    where: { code: String(code).toUpperCase(), is_active: true },
  })
  if (!country) return sendError(res, 404, 'Not found')

  const where = { country_code: country.code, is_active: true }

  const dataMb = toIntArray(req.query.data_mb)
  if (dataMb?.length) where.data_mb = { in: dataMb }

  const validityDays = toIntArray(req.query.validity_days)
  if (validityDays?.length) where.validity_days = { in: validityDays }

  if (req.query.has_5g === '1' || req.query.has_5g === 'true') where.has_5g = true

  let packages = await prisma.packages.findMany({ where })

  const sort = req.query.sort || 'cheapest'
  if (sort === 'best_value') {
    // Matches MySQL's `retail_price_cents / NULLIF(data_mb, 0) ASC`: division
    // by a zero/null data_mb yields NULL, and MySQL sorts NULL as the
    // smallest value in ASC order - so those rows must sort first, not last.
    packages.sort((a, b) => {
      const aVal = a.data_mb ? a.retail_price_cents / a.data_mb : null
      const bVal = b.data_mb ? b.retail_price_cents / b.data_mb : null
      if (aVal === null && bVal === null) return 0
      if (aVal === null) return -1
      if (bVal === null) return 1
      return aVal - bVal
    })
  } else {
    packages.sort((a, b) => a.retail_price_cents - b.retail_price_cents)
  }

  sendData(res, packages)
}
