import Image from 'next/image'
import { Check } from 'lucide-react'

const benefits = [
  'No physical SIM card required',
  'Switch plans anytime',
  'Keep your WhatsApp number',
  'Eco-friendly & 100% digital',
  'Global coverage',
  'Instant activation',
]

export default function WhyFlysimer() {
  return (
    <section className="relative overflow-hidden rounded-card bg-brand-gradient p-6 md:p-8">
      <svg className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.12]" viewBox="0 0 400 400">
        <defs>
          <pattern id="grid" width="24" height="24" patternUnits="userSpaceOnUse">
            <path d="M24 0H0V24" fill="none" stroke="white" strokeWidth="0.6" />
          </pattern>
        </defs>
        <rect width="400" height="400" fill="url(#grid)" />
      </svg>

      <div className="relative grid grid-cols-1 items-stretch gap-8 md:grid-cols-[1.1fr_0.9fr]">
        <div className="flex flex-col justify-center py-2">
          <h2 className="text-2xl font-extrabold tracking-tight text-white md:text-3xl">
            Why Choose eSIM?
          </h2>
          <ul className="mt-6 flex flex-col gap-3.5">
            {benefits.map((b) => (
              <li key={b} className="flex items-center gap-3 text-sm font-medium text-white/95 md:text-base">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-white/20">
                  <Check size={13} />
                </span>
                {b}
              </li>
            ))}
          </ul>
        </div>

        <div className="relative min-h-[220px] overflow-hidden rounded-2xl md:min-h-[320px]">
          <Image src="/images/phone-flatlay.jpg" alt="eSIM ready smartphones" fill loading="lazy" sizes="(max-width: 768px) 100vw, 40vw" className="object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />
          <div className="absolute bottom-4 left-4 flex items-center gap-2 rounded-full bg-black/60 px-3.5 py-2 backdrop-blur-sm">
            <span className="flex h-[18px] w-[18px] items-center justify-center rounded-full bg-success text-white">
              <Check size={11} />
            </span>
            <span className="text-xs font-semibold text-white">eSIM Activated</span>
          </div>
        </div>
      </div>
    </section>
  )
}
