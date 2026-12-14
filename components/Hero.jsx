import Capsule from './Capsule.jsx'
import CountrySearchInput from './CountrySearchInput.jsx'

const capsules = [
  { image: '/images/hero-europe.jpg', label: 'Europe', sub: '50+ Countries', size: 'side', position: 'center' },
  { image: '/images/hero-global.jpg', label: 'Global', sub: '200+ Countries', size: 'center', position: 'center' },
  { image: '/images/hero-asia.jpg', label: 'Asia', sub: '30+ Countries', size: 'side', position: 'center' },
]

export default function Hero({ initialCountries = null }) {
  return (
    <section className="relative overflow-hidden bg-bg-primary pt-14 pb-12 md:pt-20 md:pb-22">
      {/* Background decorative layer — always behind the capsules */}
      <div className="pointer-events-none absolute inset-0 z-[1]">
        <div className="absolute -right-32 top-0 h-[560px] w-[560px] rounded-full bg-brand-gradient-radial opacity-30 blur-3xl" />
        <div className="absolute right-10 top-40 h-72 w-72 rounded-full bg-purple-bright/20 blur-3xl" />
        <div className="absolute -left-40 bottom-0 h-96 w-96 rounded-full bg-purple/10 blur-3xl" />

        {/* Three rotated capsule/pill shapes at 45°, tight gaps, covering the top-right corner */}
        <div className="absolute -right-2 -top-[420px] hidden h-[1080px] w-[120px] rotate-45 rounded-capsule bg-gradient-to-b from-[#5B5BF7] to-[#7C6CFF] lg:block" />
        <div className="absolute -right-[110px] -top-[340px] hidden h-[1080px] w-[120px] rotate-45 rounded-capsule bg-gradient-to-b from-[#5B5BF7] to-[#7C6CFF] lg:block" />
        <div className="absolute -right-[202px] -top-[248px] hidden h-[1080px] w-[120px] rotate-45 rounded-capsule bg-gradient-to-b from-[#5B5BF7] to-[#7C6CFF] lg:block" />
      </div>

      <div className="container-app relative z-10 grid grid-cols-1 items-center gap-14 lg:grid-cols-[1fr_auto]">
        {/* Left content — no entrance animation here: this is the LCP-critical
            above-the-fold text, and a fade-in delay directly pushes out LCP. */}
        <div className="max-w-xl">
          <p className="eyebrow mb-5">Stay Connected Anywhere</p>
          <h1 className="text-[38px] leading-[1.05] font-extrabold tracking-tight text-text-main sm:text-[48px] md:text-[64px] lg:text-[72px]">
            Global eSIM
            <br />
            Data Plans
          </h1>
          <p className="mt-6 max-w-md text-base leading-relaxed text-text-secondary md:text-lg">
            Stay connected wherever you travel with affordable eSIM data plans across 200+ countries. No physical SIM. No roaming surprises.
          </p>

          <CountrySearchInput className="mt-8 max-w-md" initialCountries={initialCountries} />
        </div>

        {/* Foreground capsule layer (hidden on mobile/tablet, shown from lg up) */}
        <div className="relative z-10 hidden items-center justify-center lg:flex">
          {capsules.map((c, i) => (
            <Capsule
              key={c.label}
              {...c}
              className={i === 0 ? '' : '-ml-3'}
            />
          ))}
        </div>
      </div>
    </section>
  )
}
