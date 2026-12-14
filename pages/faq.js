import { useState } from 'react'
import Seo from '../components/Seo.jsx'
import { ChevronDown } from 'lucide-react'
import PageHeader from '../components/PageHeader.jsx'
import CTA from '../components/CTA.jsx'

const faqGroups = [
  {
    title: 'Getting Started',
    items: [
      { q: 'What is an eSIM?', a: 'An eSIM is a digital SIM embedded in your device that lets you activate a mobile plan without a physical SIM card. You simply scan a QR code to get connected.' },
      { q: 'How do I know if my device supports eSIM?', a: 'Most phones released since 2019 support eSIM, including iPhone XS and later, Samsung Galaxy S20 and later, and Google Pixel 3 and later. Check your device settings under Cellular or Mobile Data for an "Add eSIM" option.' },
      { q: 'How long does activation take?', a: 'Activation is instant. Once you scan your QR code, your eSIM connects to the local network within seconds.' },
    ],
  },
  {
    title: 'Plans & Pricing',
    items: [
      { q: 'Can I switch plans after purchase?', a: 'Yes, you can purchase a new plan anytime — regional, country-specific, or global — without needing a new physical SIM.' },
      { q: 'Do unused data allowances roll over?', a: 'Data allowances are valid for the duration of your chosen plan and do not roll over once the validity period ends.' },
      { q: 'Are there any hidden fees?', a: 'No. The price you see at checkout is the price you pay — no roaming surcharges, no activation fees.' },
    ],
  },
  {
    title: 'Using Your eSIM',
    items: [
      { q: 'Will I keep my WhatsApp number?', a: 'Yes. Your Flysimer eSIM is a separate data-only line, so your primary number and WhatsApp stay active as normal.' },
      { q: 'Can I use my eSIM for hotspot/tethering?', a: 'Most Flysimer plans support hotspot and tethering — check the plan details page for confirmation on your selected plan.' },
      { q: 'What happens if I run out of data?', a: 'You can top up instantly from your account or purchase a new plan — no need to wait or visit a store.' },
    ],
  },
]

export default function FAQ() {
  const [open, setOpen] = useState('0-0')

  return (
    <>
      <Seo title="FAQs" description="Frequently asked questions about flysimer eSIM data plans — activation, compatibility, and more." path="/faq" />
      <PageHeader
        eyebrow="Support Center"
        title="Frequently Asked Questions"
        description="Everything you need to know about Flysimer eSIM plans, activation, and support."
      />

      <section className="section-pad">
        <div className="container-app max-w-3xl">
          {faqGroups.map((group, gi) => (
            <div key={group.title} className="mb-10 last:mb-0">
              <h2 className="mb-4 text-lg font-bold text-text-main">{group.title}</h2>
              <div className="flex flex-col gap-3">
                {group.items.map((item, ii) => {
                  const key = `${gi}-${ii}`
                  const isOpen = open === key
                  return (
                    <div key={key} className="card-base overflow-hidden">
                      <button
                        onClick={() => setOpen(isOpen ? null : key)}
                        className="flex w-full items-center justify-between gap-4 p-5 text-left"
                      >
                        <span className="text-sm font-semibold text-text-main">{item.q}</span>
                        <ChevronDown
                          size={18}
                          className={`shrink-0 text-purple-bright transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`}
                        />
                      </button>
                      {isOpen && (
                        <p className="border-t border-border p-5 pt-4 text-sm leading-relaxed text-text-muted">{item.a}</p>
                      )}
                    </div>
                  )
                })}
              </div>
            </div>
          ))}
        </div>
      </section>

      <div className="section-pad">
        <CTA />
      </div>
    </>
  )
}
