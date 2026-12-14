import { Zap, Globe2, QrCode, ShieldCheck, Headset } from 'lucide-react'

const features = [
  { icon: Zap, title: 'Instant Delivery', desc: 'Get your eSIM in seconds.' },
  { icon: Globe2, title: 'No Roaming Fees', desc: 'Local data rates wherever you travel.' },
  { icon: QrCode, title: 'Easy to Use', desc: 'Scan QR code and connect.' },
  { icon: ShieldCheck, title: 'Secure Payments', desc: '100% secure checkout.' },
  { icon: Headset, title: '24/7 Support', desc: "We're here whenever you need help." },
]

export default function FeatureStrip() {
  return (
    <section className="bg-bg-secondary py-10 md:py-14">
      <div className="container-app">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {features.map((f, i) => (
            <div
              key={f.title}
              className="card-base card-hover flex items-start gap-3.5 p-5"
            >
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-purple/10 text-purple-bright">
                <f.icon size={20} />
              </span>
              <div>
                <p className="text-sm font-semibold text-text-main">{f.title}</p>
                <p className="mt-1 text-xs leading-relaxed text-text-muted">{f.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
