import { prisma } from '../../../../lib/db.js'
import { withCronOrAdmin } from '../../../../lib/auth/withCronOrAdmin.js'
import { listPackages } from '../../../../lib/esim/triposim.js'
import { sendError } from '../../../../lib/api/serialize.js'

const MARKUP = Number(process.env.ESIM_MARKUP_PERCENTAGE || 40)

// TripoSim has no endpoint that lists supported countries, so every ISO
// 3166-1 alpha-2 code is probed against /packages?country={code} to find
// which ones it actually supports. Country name/region come from TripoSim's
// own response, not hardcoded.
const ISO_CODES = [
  'AD', 'AE', 'AF', 'AG', 'AI', 'AL', 'AM', 'AO', 'AR', 'AS', 'AT', 'AU', 'AW', 'AX', 'AZ',
  'BA', 'BB', 'BD', 'BE', 'BF', 'BG', 'BH', 'BI', 'BJ', 'BL', 'BM', 'BN', 'BO', 'BQ', 'BR', 'BS', 'BT', 'BW', 'BY', 'BZ',
  'CA', 'CD', 'CF', 'CG', 'CH', 'CI', 'CK', 'CL', 'CM', 'CN', 'CO', 'CR', 'CU', 'CV', 'CW', 'CX', 'CY', 'CZ',
  'DE', 'DJ', 'DK', 'DM', 'DO', 'DZ',
  'EC', 'EE', 'EG', 'EH', 'ER', 'ES', 'ET',
  'FI', 'FJ', 'FK', 'FM', 'FO', 'FR',
  'GA', 'GB', 'GD', 'GE', 'GF', 'GG', 'GH', 'GI', 'GL', 'GM', 'GN', 'GP', 'GQ', 'GR', 'GT', 'GU', 'GW', 'GY',
  'HK', 'HN', 'HR', 'HT', 'HU',
  'ID', 'IE', 'IL', 'IM', 'IN', 'IO', 'IQ', 'IR', 'IS', 'IT',
  'JE', 'JM', 'JO', 'JP',
  'KE', 'KG', 'KH', 'KI', 'KM', 'KN', 'KP', 'KR', 'KW', 'KY', 'KZ',
  'LA', 'LB', 'LC', 'LI', 'LK', 'LR', 'LS', 'LT', 'LU', 'LV', 'LY',
  'MA', 'MC', 'MD', 'ME', 'MF', 'MG', 'MH', 'MK', 'ML', 'MM', 'MN', 'MO', 'MP', 'MQ', 'MR', 'MS', 'MT', 'MU', 'MV', 'MW', 'MX', 'MY', 'MZ',
  'NA', 'NC', 'NE', 'NF', 'NG', 'NI', 'NL', 'NO', 'NP', 'NR', 'NU', 'NZ',
  'OM',
  'PA', 'PE', 'PF', 'PG', 'PH', 'PK', 'PL', 'PM', 'PR', 'PS', 'PT', 'PW', 'PY',
  'QA',
  'RE', 'RO', 'RS', 'RU', 'RW',
  'SA', 'SB', 'SC', 'SD', 'SE', 'SG', 'SH', 'SI', 'SJ', 'SK', 'SL', 'SM', 'SN', 'SO', 'SR', 'SS', 'ST', 'SV', 'SX', 'SY', 'SZ',
  'TC', 'TD', 'TG', 'TH', 'TJ', 'TK', 'TL', 'TM', 'TN', 'TO', 'TR', 'TT', 'TV', 'TW', 'TZ',
  'UA', 'UG', 'US', 'UY', 'UZ',
  'VA', 'VC', 'VE', 'VG', 'VI', 'VN', 'VU',
  'WF', 'WS',
  'YE', 'YT',
  'ZA', 'ZM', 'ZW',
]

export default withCronOrAdmin(async (req, res) => {
  if (req.method !== 'POST') return sendError(res, 405, 'Method not allowed')

  const fresh = req.query.fresh === '1' || req.query.fresh === 'true'
  const limit = req.query.limit ? Number(req.query.limit) : null

  let codes = ISO_CODES
  if (!fresh) {
    const known = await prisma.countries.findMany({ select: { code: true } })
    const knownSet = new Set(known.map((c) => c.code))
    codes = codes.filter((c) => !knownSet.has(c))
  }
  if (limit) codes = codes.slice(0, limit)

  let found = 0

  for (const code of codes) {
    let packages
    try {
      // eslint-disable-next-line no-await-in-loop
      packages = await listPackages(code)
    } catch {
      continue
    }
    if (!packages.length) continue

    const first = packages[0]
    // eslint-disable-next-line no-await-in-loop
    const country = await prisma.countries.upsert({
      where: { code },
      create: {
        code,
        name: first.destination ?? code,
        region: first.region ?? null,
        is_active: true,
        created_at: new Date(),
        updated_at: new Date(),
      },
      update: {
        name: first.destination ?? code,
        region: first.region ?? null,
        is_active: true,
        updated_at: new Date(),
      },
    })

    for (const data of packages) {
      const wholesaleCents = Number(data.price)
      const retailCents = Math.round(wholesaleCents * (1 + MARKUP / 100))

      // eslint-disable-next-line no-await-in-loop
      await prisma.packages.upsert({
        where: { triposim_id: data.id },
        create: {
          triposim_id: data.id,
          provider: 'triposim',
          country_code: country.code,
          country_name: country.name,
          region: data.region ?? country.region,
          type: data.type ?? 'local',
          name: data.name,
          data_mb: data.data_mb,
          validity_days: data.validity_days,
          has_5g: !!data.has_5g,
          supports_topup: !!data.supports_topup,
          wholesale_price_cents: wholesaleCents,
          retail_price_cents: retailCents,
          is_active: true,
          last_synced_at: new Date(),
          created_at: new Date(),
          updated_at: new Date(),
        },
        update: {
          country_name: country.name,
          region: data.region ?? country.region,
          name: data.name,
          data_mb: data.data_mb,
          validity_days: data.validity_days,
          has_5g: !!data.has_5g,
          supports_topup: !!data.supports_topup,
          wholesale_price_cents: wholesaleCents,
          retail_price_cents: retailCents,
          is_active: true,
          last_synced_at: new Date(),
          updated_at: new Date(),
        },
      })
    }

    // eslint-disable-next-line no-await-in-loop
    const packageCount = await prisma.packages.count({ where: { country_code: country.code, is_active: true } })
    // eslint-disable-next-line no-await-in-loop
    const cheapest = await prisma.packages.aggregate({
      _min: { retail_price_cents: true },
      where: { country_code: country.code, is_active: true },
    })
    // eslint-disable-next-line no-await-in-loop
    await prisma.countries.update({
      where: { id: country.id },
      data: { package_count: packageCount, starting_price_cents: cheapest._min.retail_price_cents },
    })

    found += 1
  }

  res.status(200).json({ data: { found, tried: codes.length } })
})
