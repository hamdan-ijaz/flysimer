import { prisma } from '../../../../lib/db.js'
import { withCronOrAdmin } from '../../../../lib/auth/withCronOrAdmin.js'
import { listPackages } from '../../../../lib/esim/triposim.js'
import { sendError } from '../../../../lib/api/serialize.js'

const MARKUP = Number(process.env.ESIM_MARKUP_PERCENTAGE || 40)

export default withCronOrAdmin(async (req, res) => {
  if (req.method !== 'POST') return sendError(res, 405, 'Method not allowed')

  const countries = await prisma.countries.findMany({ where: { is_active: true } })
  let totalSynced = 0

  for (const country of countries) {
    // eslint-disable-next-line no-await-in-loop
    const packages = await listPackages(country.code)

    for (const data of packages) {
      // TripoSim's "price" field is integer cents despite lacking a _cents suffix.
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
          updated_at: new Date(),
        },
      })
      totalSynced += 1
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
  }

  res.status(200).json({ data: { synced: totalSynced, countries: countries.length } })
})
