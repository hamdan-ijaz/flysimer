import Link from 'next/link'
import Image from 'next/image'
import dynamic from 'next/dynamic'
import { ArrowRight } from 'lucide-react'
import Seo from '../components/Seo.jsx'
import Hero from '../components/Hero.jsx'
import PaymentMethods from '../components/PaymentMethods.jsx'
import CountrySlider from '../components/CountrySlider.jsx'
import FeatureStrip from '../components/FeatureStrip.jsx'
import PlanCard from '../components/PlanCard.jsx'
import RegionCard from '../components/RegionCard.jsx'
import HowItWorks from '../components/HowItWorks.jsx'
import WhyFlysimer from '../components/WhyFlysimer.jsx'
import CountryExplorer from '../components/CountryExplorer.jsx'
import GlobalCoverage from '../components/GlobalCoverage.jsx'
import CTA from '../components/CTA.jsx'
import { PlansApi, RegionsApi, CountriesApi, BlogApi } from '../lib/api/resources.js'
import { mapPackage, buildRegions, mapBlog, mapCountry } from '../lib/api/mappers.js'
import { sanitizeProps } from '../lib/sanitizeProps.js'

// No SEO value (quotes, no crawlable links) and it's the heaviest Swiper
// instance on the page (autoplay + pagination modules) - loading it only
// after hydration keeps its JS/CSS out of the critical render path instead
// of competing with the hero/country-list content for initial paint.
const Testimonials = dynamic(() => import('../components/Testimonials.jsx'), {
  ssr: false,
  loading: () => <div className="h-[280px]" />,
})

export default function Home({ popularPlans, regions, blogs, countries }) {
  return (
    <>
      <Seo path="/" />
      <Hero initialCountries={countries} />
      <PaymentMethods />
      <CountrySlider initialCountries={countries} />
      <FeatureStrip />

      <section className="section-pad bg-bg-primary">
        <div className="container-app grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Popular Plans */}
          <div className="card-base p-5 sm:p-6 md:p-8">
            <div className="mb-6 flex flex-col gap-3 xs:flex-row xs:items-center xs:justify-between">
              <h2 className="text-xl font-bold text-text-main">Popular eSIM Plans</h2>
              <Link href="/plans" className="w-fit shrink-0 whitespace-nowrap rounded-full border border-border px-4 py-2 text-xs font-semibold text-text-main transition-all duration-300 hover:border-purple-bright/60 hover:bg-white/5">
                View All Plans
              </Link>
            </div>
            <div className="grid grid-cols-1 gap-4 xs:grid-cols-2">
              {popularPlans.map((plan) => (
                <PlanCard key={plan.id} plan={plan} compact />
              ))}
            </div>
          </div>

          {/* Top Regions */}
          <div className="card-base p-5 sm:p-6 md:p-8">
            <div className="mb-6 flex flex-col gap-3 xs:flex-row xs:items-center xs:justify-between">
              <h2 className="text-xl font-bold text-text-main">Top Regions</h2>
              <Link href="/regions" className="w-fit shrink-0 whitespace-nowrap rounded-full border border-border px-4 py-2 text-xs font-semibold text-text-main transition-all duration-300 hover:border-purple-bright/60 hover:bg-white/5">
                View All Regions
              </Link>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {regions.map((region) => (
                <RegionCard key={region.slug} region={region} />
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="pb-16 md:pb-24">
        <div className="container-app grid grid-cols-1 gap-6 lg:grid-cols-2">
          <HowItWorks />
          <WhyFlysimer />
        </div>
      </section>

      <CountryExplorer initialCountries={countries} />
      <GlobalCoverage />

      <section className="pb-16 md:pb-24">
        <div className="container-app grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Testimonials />

          <div>
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-xl font-bold text-text-main">Latest from Our Blog</h2>
              <Link href="/blog" className="text-sm font-semibold text-purple-bright transition-colors hover:text-white">
                View All Blogs
              </Link>
            </div>
            <div className="flex flex-col gap-4">
              {blogs.map((blog) => (
                <Link
                  key={blog.slug}
                  href={`/blog/${blog.slug}`}
                  className="card-base card-hover group flex gap-4 overflow-hidden p-3"
                >
                  <div className="relative h-20 w-24 shrink-0 overflow-hidden rounded-xl">
                    <Image src={blog.image} alt={blog.title} fill sizes="96px" className="object-cover" />
                  </div>
                  <div className="flex flex-1 flex-col justify-center">
                    <p className="text-xs text-text-muted">{blog.date}</p>
                    <p className="mt-1 text-sm font-semibold leading-snug text-text-main">{blog.title}</p>
                    <span className="mt-2 flex items-center gap-1 text-xs font-semibold text-purple-bright">
                      Read More <ArrowRight size={12} />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      <div className="pb-16 md:pb-24">
        <CTA />
      </div>
    </>
  )
}

export async function getStaticProps() {
  const [plansRes, regionsRes, countriesRes, blogsRes] = await Promise.all([
    PlansApi.homepageTabs('popular').catch(() => ({ data: [] })),
    RegionsApi.list().catch(() => ({ data: [] })),
    CountriesApi.list().catch(() => ({ data: [] })),
    BlogApi.list().catch(() => ({ data: [] })),
  ])

  const countries = (countriesRes.data || []).map(mapCountry)

  return {
    props: sanitizeProps({
      popularPlans: (plansRes.data || []).slice(0, 4).map(mapPackage),
      regions: buildRegions(regionsRes.data || [], countriesRes.data || []).slice(0, 6),
      blogs: (blogsRes.data || []).slice(0, 2).map(mapBlog),
      countries,
    }),
    // Regenerates in the background at most once every 5 minutes - new
    // countries/packages/blog posts or price changes show up without a
    // full rebuild+redeploy, same intent as the old Puppeteer prerender
    // but done natively and correctly by the framework.
    revalidate: 300,
  }
}
