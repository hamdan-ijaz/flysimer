import { prisma } from '../../../../lib/db.js'
import { withCronOrAdmin } from '../../../../lib/auth/withCronOrAdmin.js'
import { listPackagesByType } from '../../../../lib/esim/triposim.js'
import { sendError } from '../../../../lib/api/serialize.js'

const MARKUP = Number(process.env.ESIM_MARKUP_PERCENTAGE || 40)

export default withCronOrAdmin(async (req, res) => {
  if (req.method !== 'POST') return sendError(res, 405, 'Method not allowed')

  const results = {}

  for (const type of ['regional', 'global']) {
    let total = 0
    let page = 1

    // eslint-disable-next-line no-constant-condition
    while (true) {
      // eslint-disable-next-line no-await-in-loop
      const packages = await listPackagesByType(type, page)
      if (!packages.length) break

      for (const data of packages) {
        const wholesaleCents = Number(data.price)
        const retailCents = Math.round(wholesaleCents * (1 + MARKUP / 100))

        // eslint-disable-next-line no-await-in-loop
        await prisma.packages.upsert({
          where: { triposim_id: data.id },
          create: {
            triposim_id: data.id,
            provider: 'triposim',
            country_code: null,
            country_name: null,
            region: data.region ?? null,
            type,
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
            region: data.region ?? null,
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

      total += packages.length
      page += 1
      if (page > 50) break // safety cap, never expected to legitimately need this many pages
    }

    results[type] = total
  }

  res.status(200).json({ data: results })
})
