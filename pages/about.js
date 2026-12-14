import Image from 'next/image'
import { Globe2, Users, ShieldCheck, Sparkles } from 'lucide-react'
import Seo from '../components/Seo.jsx'
import PageHeader from '../components/PageHeader.jsx'
import CTA from '../components/CTA.jsx'

const values = [
  { icon: Globe2, title: 'Global First', desc: 'We built Flysimer for travelers who cross borders often, not occasionally.' },
  { icon: ShieldCheck, title: 'Reliable Coverage', desc: 'Partnered with top-tier local carriers so you never lose signal where it matters.' },
  { icon: Sparkles, title: 'Effortless Design', desc: 'From checkout to activation, every step is designed to take under two minutes.' },
  { icon: Users, title: 'Real Support', desc: 'A human support team available 24/7, not just a help-center article.' },
]

const stats = [
  { value: '200+', label: 'Countries Covered' },
  { value: '500+', label: 'Network Partners' },
  { value: '1M+', label: 'eSIMs Activated' },
  { value: '4.9/5', label: 'Average Rating' },
]

export default function About() {
  return (
    <>
      <Seo title="About Us" description="Learn about flysimer — global eSIM data plans for travelers, with instant activation and no roaming fees." path="/about" />
      <PageHeader
        eyebrow="Our Story"
        title="Connecting Travelers, Everywhere"
        description="Flysimer started with a simple frustration: why is staying connected abroad still this hard? We set out to fix it."
      />

      <section className="section-pad">
        <div className="container-app grid grid-cols-1 items-center gap-10 lg:grid-cols-2">
          <div>
            <h2 className="section-heading">Built for the modern traveler</h2>
            <p className="mt-5 text-sm leading-relaxed text-text-secondary md:text-base">
              We founded Flysimer after one too many airport SIM-kiosk queues and surprise roaming bills. Today,
              we partner with mobile network operators across 200+ countries to deliver instant, affordable data
              plans that activate before you even land.
            </p>
            <p className="mt-4 text-sm leading-relaxed text-text-secondary md:text-base">
              No physical SIM cards, no store visits, no losing your home number. Just a QR code and a connection
              that works the moment you need it.
            </p>
          </div>
          <div className="relative h-72 overflow-hidden rounded-card border border-border md:h-96">
            <Image src="/images/team-office.jpg" alt="Flysimer team" fill sizes="(max-width: 1024px) 100vw, 50vw" className="object-cover" />
          </div>
        </div>
      </section>

      <section className="section-pad bg-bg-secondary">
        <div className="container-app grid grid-cols-2 gap-6 md:grid-cols-4">
          {stats.map((s) => (
            <div key={s.label} className="card-base p-6 text-center">
              <p className="text-2xl font-extrabold text-text-main md:text-3xl">{s.value}</p>
              <p className="mt-1 text-xs text-text-muted">{s.label}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="section-pad">
        <div className="container-app">
          <h2 className="section-heading mb-10 text-center">What We Stand For</h2>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {values.map((v) => (
              <div key={v.title} className="card-base card-hover p-6">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-purple/10 text-purple-bright">
                  <v.icon size={20} />
                </span>
                <p className="mt-4 text-sm font-bold text-text-main">{v.title}</p>
                <p className="mt-2 text-xs leading-relaxed text-text-muted">{v.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <div className="section-pad">
        <CTA />
      </div>
    </>
  )
}
