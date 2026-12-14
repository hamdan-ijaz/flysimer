import { useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import Seo from '../components/Seo.jsx'
import { Wifi, Zap, ShieldCheck, ChevronDown } from 'lucide-react'
import PlanCard from '../components/PlanCard.jsx'
import PlanFilterBar from '../components/PlanFilterBar.jsx'
import Breadcrumb from '../components/Breadcrumb.jsx'
import { CountriesApi } from '../lib/api/resources.js'
import { mapCountry } from '../lib/api/mappers.js'
import { sanitizeProps } from '../lib/sanitizeProps.js'
import usePlanFilters from '../hooks/usePlanFilters.js'

const faqs = [
  {
    q: 'How do I activate my eSIM?',
    a: 'After purchase, you will receive a QR code by email. Scan it in your device settings under Cellular / Mobile Data > Add eSIM, and your plan activates instantly.',
  },
  {
    q: 'Does my phone support eSIM?',
    a: 'Most flagship phones released after 2019 support eSIM, including iPhone XS and later, and most recent Samsung, Google Pixel, and Huawei models.',
  },
  {
    q: 'Can I keep my regular number active?',
    a: 'Yes. Your Flysimer eSIM runs as a separate data-only line, so your primary number stays active for calls, texts, and WhatsApp.',
  },
]

export default function CountryDetails({ country }) {
  const [openFaq, setOpenFaq] = useState(0)
  const displayPlans = country.packages ?? []
  const { filtered, sort, setSort, priceFilter, setPriceFilter, dataFilter, setDataFilter } =
    usePlanFilters(displayPlans)

  return (
    <>
      <Seo
        title={country.seoTitle || `${country.name} eSIM Data Plans`}
        description={country.seoDescription || `Get an instant eSIM for ${country.name}. Starting from ${country.startingPrice}. No roaming fees, instant activation.`}
        path={`/${country.slug}`}
        image={country.image}
      />
      <Breadcrumb items={[{ label: 'Countries', to: '/countries' }, { label: country.name }]} />
      <section className="relative overflow-hidden border-b border-border">
        <div className="absolute inset-0">
          <Image src={country.image} alt={country.name} fill priority sizes="100vw" className="object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-bg-primary via-bg-primary/80 to-bg-primary/40" />
        </div>
        <div className="container-app relative flex min-h-[380px] flex-col justify-end py-14 md:min-h-[440px]">
          <div className="flex items-center gap-3">
            <Image src={country.flag} alt="" width={40} height={40} unoptimized className="h-10 w-10 rounded-full border-2 border-bg-primary object-cover" />
            <p className="eyebrow">eSIM for {country.name}</p>
          </div>
          <h1 className="mt-4 max-w-xl text-4xl font-extrabold tracking-tight text-white md:text-5xl">
            {country.name} eSIM
          </h1>
          <p className="mt-3 text-lg font-semibold text-purple-bright">
            Starting from {country.startingPrice}
          </p>
          <div className="mt-5 flex flex-wrap gap-4 text-sm text-white/85">
            <span className="flex items-center gap-1.5"><Wifi size={15} /> {country.coverage}</span>
            <span className="flex items-center gap-1.5"><Zap size={15} /> Instant activation</span>
            <span className="flex items-center gap-1.5"><ShieldCheck size={15} /> No roaming fees</span>
          </div>
        </div>
      </section>

      <section className="section-pad">
        <div className="container-app">
          <h2 className="section-heading mb-8">Available Plans</h2>
          {displayPlans.length === 0 ? (
            <p className="text-sm text-text-muted">No active plans for this country right now.</p>
          ) : (
            <>
              <PlanFilterBar
                sort={sort}
                setSort={setSort}
                priceFilter={priceFilter}
                setPriceFilter={setPriceFilter}
                dataFilter={dataFilter}
                setDataFilter={setDataFilter}
              />
              {filtered.length === 0 ? (
                <p className="text-sm text-text-muted">No plans match your filters. Try a wider range.</p>
              ) : (
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {filtered.map((plan) => (
                    <PlanCard key={plan.id} plan={plan} />
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </section>

      <section className="section-pad bg-bg-secondary">
        <div className="container-app grid grid-cols-1 gap-10 lg:grid-cols-3">
          <div className="card-base p-6">
            <h3 className="mb-3 text-lg font-bold text-text-main">Coverage</h3>
            <p className="text-sm leading-relaxed text-text-muted">
              Full nationwide {country.coverage} coverage across major cities and rural areas in {country.name}, powered by top-tier local network partners.
            </p>
          </div>
          <div className="card-base p-6">
            <h3 className="mb-3 text-lg font-bold text-text-main">Available Plans</h3>
            <p className="text-sm leading-relaxed text-text-muted">
              {country.networks} data plans available for {country.name}, automatically selecting the strongest available signal.
            </p>
          </div>
          <div className="card-base p-6">
            <h3 className="mb-3 text-lg font-bold text-text-main">How to Activate</h3>
            <p className="text-sm leading-relaxed text-text-muted">
              Purchase your plan, scan the QR code sent to your email, and enjoy instant data — no store visit, no physical SIM.
            </p>
          </div>
        </div>
      </section>

      <section className="section-pad">
        <div className="container-app max-w-3xl">
          <h2 className="section-heading mb-8">Frequently Asked Questions</h2>
          <div className="flex flex-col gap-3">
            {faqs.map((f, i) => (
              <div key={f.q} className="card-base overflow-hidden">
                <button
                  onClick={() => setOpenFaq(openFaq === i ? -1 : i)}
                  className="flex w-full items-center justify-between gap-4 p-5 text-left"
                >
                  <span className="text-sm font-semibold text-text-main">{f.q}</span>
                  <ChevronDown
                    size={18}
                    className={`shrink-0 text-purple-bright transition-transform duration-300 ${openFaq === i ? 'rotate-180' : ''}`}
                  />
                </button>
                {openFaq === i && (
                  <p className="border-t border-border p-5 pt-4 text-sm leading-relaxed text-text-muted">{f.a}</p>
                )}
              </div>
            ))}
          </div>
          <Link href="/faq" className="mt-6 inline-block text-sm font-semibold text-purple-bright hover:text-white">
            View all FAQs →
          </Link>
        </div>
      </section>
    </>
  )
}

export async function getStaticPaths() {
  const res = await CountriesApi.list().catch(() => ({ data: [] }))
  const paths = (res.data || []).map((c) => ({ params: { slug: mapCountry(c).slug } }))
  return { paths, fallback: 'blocking' }
}

export async function getStaticProps({ params }) {
  const listRes = await CountriesApi.list().catch(() => ({ data: [] }))
  const match = (listRes.data || []).map(mapCountry).find((c) => c.slug === params.slug)

  if (!match) {
    return { notFound: true, revalidate: 300 }
  }

  const detailRes = await CountriesApi.get(match.code).catch(() => null)
  if (!detailRes?.data) {
    return { notFound: true, revalidate: 300 }
  }

  return {
    props: sanitizeProps({ country: mapCountry(detailRes.data) }),
    revalidate: 300,
  }
}
