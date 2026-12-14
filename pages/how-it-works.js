import Link from 'next/link'
import Seo from '../components/Seo.jsx'
import { ListChecks, QrCode, Wifi, Smartphone, HelpCircle } from 'lucide-react'
import PageHeader from '../components/PageHeader.jsx'
import CTA from '../components/CTA.jsx'
import EsimCard from '../components/EsimCard.jsx'

const steps = [
  { num: '01', icon: ListChecks, title: 'Choose Plan', desc: 'Browse plans by country or region and select the data plan that suits your trip length and needs.' },
  { num: '02', icon: QrCode, title: 'Scan QR Code', desc: 'Receive your QR code instantly by email after checkout, and scan it in your device settings.' },
  { num: '03', icon: Wifi, title: 'Connect', desc: 'Your eSIM activates automatically when you arrive, giving you instant internet wherever you go.' },
]

const compatibility = [
  'iPhone XS, XR and newer',
  'Samsung Galaxy S20 and newer',
  'Google Pixel 3 and newer',
  'Most iPads and tablets released since 2018',
]

export default function HowItWorksPage() {
  return (
    <>
      <Seo title="How It Works" description="Learn how to get started with a flysimer eSIM — choose a plan, scan a QR code, and connect instantly." path="/how-it-works" />
      <PageHeader
        eyebrow="Getting Started"
        title="How eSIM Works"
        description="Getting connected with Flysimer takes less than five minutes. Here's exactly what happens from purchase to activation."
      />

      <section className="section-pad">
        <div className="container-app">
          <div className="relative flex flex-col gap-12 md:flex-row md:items-start md:justify-between">
            <div className="pointer-events-none absolute left-8 right-8 top-8 hidden border-t-2 border-dashed border-border md:block" />
            {steps.map((s) => (
              <div key={s.num} className="relative z-10 flex flex-1 flex-col items-center text-center">
                <span className="flex h-16 w-16 items-center justify-center rounded-full bg-brand-gradient text-white shadow-glow">
                  <s.icon size={26} />
                </span>
                <span className="mt-4 text-xs font-bold text-purple-bright">STEP {s.num}</span>
                <p className="mt-2 text-lg font-bold text-text-main">{s.title}</p>
                <p className="mt-2 max-w-xs text-sm leading-relaxed text-text-muted">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section-pad bg-bg-secondary">
        <div className="container-app grid grid-cols-1 items-center gap-10 lg:grid-cols-2">
          <EsimCard />

          <div className="flex flex-col gap-6">
            <div className="card-base p-6 md:p-8">
              <div className="mb-5 flex items-center gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-purple/10 text-purple-bright"><Smartphone size={20} /></span>
                <h2 className="text-xl font-bold text-text-main">Device Compatibility</h2>
              </div>
              <ul className="flex flex-col gap-3">
                {compatibility.map((c) => (
                  <li key={c} className="flex items-center gap-3 text-sm text-text-secondary">
                    <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-purple-bright" /> {c}
                  </li>
                ))}
              </ul>
            </div>

            <div className="card-base p-6 md:p-8">
              <div className="mb-5 flex items-center gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-purple/10 text-purple-bright"><HelpCircle size={20} /></span>
                <h2 className="text-xl font-bold text-text-main">Need Help?</h2>
              </div>
              <p className="text-sm leading-relaxed text-text-muted">
                Our support team is available 24/7 to help with activation, troubleshooting, or picking the right plan for your trip.
              </p>
              <Link href="/contact" className="btn-primary mt-6">Contact Support</Link>
            </div>
          </div>
        </div>
      </section>

      <div className="section-pad">
        <CTA />
      </div>
    </>
  )
}
