import Link from 'next/link'
import Image from 'next/image'
import Seo from '../../components/Seo.jsx'
import { ArrowRight } from 'lucide-react'
import PageHeader from '../../components/PageHeader.jsx'
import Breadcrumb from '../../components/Breadcrumb.jsx'
import { RegionsApi, CountriesApi } from '../../lib/api/resources.js'
import { buildRegions } from '../../lib/api/mappers.js'
import { sanitizeProps } from '../../lib/sanitizeProps.js'

export default function Regions({ regions }) {
  return (
    <>
      <Seo title="eSIM by Region" description="Browse regional eSIM data plans covering multiple countries in one plan." path="/regions" />
      <Breadcrumb items={[{ label: 'Regions' }]} />
      <PageHeader
        eyebrow="Regional Coverage"
        title="Top Regions"
        description="Traveling across borders? Get one regional eSIM that covers every country on your route."
      />

      <section className="section-pad">
        <div className="container-app">
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {regions.map((region) => (
              <div key={region.slug} className="card-base card-hover group overflow-hidden">
                <div className="relative h-44 overflow-hidden">
                  <Image
                    src={region.image}
                    alt={region.name}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    className="object-cover"
                  />
                </div>
                <div className="p-6">
                  <h3 className="text-lg font-bold text-text-main">{region.name}</h3>
                  <p className="mt-1 text-sm text-text-muted">{region.countryLabel}</p>
                  <div className="mt-5 flex items-center justify-between border-t border-border pt-4">
                    <div>
                      <p className="text-[11px] text-text-muted">From</p>
                      <p className="text-lg font-bold text-text-main">{region.startingPrice}</p>
                    </div>
                    <Link
                      href={`/regions/${region.slug}`}
                      className="flex items-center gap-1.5 rounded-full border border-border px-4 py-2.5 text-xs font-semibold text-text-main transition-all duration-300 hover:border-purple-bright/60 hover:bg-white/5"
                    >
                      View Plans <ArrowRight size={13} />
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  )
}

export async function getStaticProps() {
  const [regionsRes, countriesRes] = await Promise.all([
    RegionsApi.list().catch(() => ({ data: [] })),
    CountriesApi.list().catch(() => ({ data: [] })),
  ])

  return {
    props: sanitizeProps({ regions: buildRegions(regionsRes.data || [], countriesRes.data || []) }),
    revalidate: 300,
  }
}
