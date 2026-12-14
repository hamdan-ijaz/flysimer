import Image from 'next/image'
import useInView from '../hooks/useCountUp.js'
import StatCounter from './StatCounter.jsx'

const stats = [
  { value: '200+', label: 'Countries' },
  { value: '500+', label: 'Networks' },
  { value: '99%', label: 'Coverage' },
  { value: '24/7', label: 'Support' },
]

export default function GlobalCoverage() {
  const [statsRef, statsInView] = useInView({ threshold: 0.3 })

  return (
    <section className="section-pad bg-bg-primary">
      <div className="container-app">
        <div className="relative overflow-hidden rounded-card border border-border">
          <div className="relative h-[380px] w-full md:h-[460px]">
            <Image src="/images/world-map.jpg" alt="Global network coverage map" fill loading="lazy" sizes="100vw" className="object-cover" />
          </div>
          <div className="absolute inset-0 bg-gradient-to-t from-bg-primary via-bg-primary/70 to-bg-primary/40" />

          {/* Glowing connection points */}
          {[
            { top: '28%', left: '22%' },
            { top: '38%', left: '48%' },
            { top: '24%', left: '68%' },
            { top: '55%', left: '78%' },
            { top: '62%', left: '35%' },
            { top: '45%', left: '85%' },
          ].map((pos, i) => (
            <span
              key={i}
              className="absolute h-2.5 w-2.5 animate-pulse rounded-full bg-purple-bright shadow-[0_0_16px_6px_rgba(112,103,255,0.6)]"
              style={pos}
            />
          ))}

          <div className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center">
            <p className="eyebrow mb-3">Worldwide Network</p>
            <h2 className="max-w-lg text-3xl font-extrabold leading-tight tracking-tight text-white md:text-4xl">
              One eSIM.
              <br />
              The Whole World.
            </h2>

            <div ref={statsRef} className="mt-10 grid w-full max-w-2xl grid-cols-2 gap-6 md:grid-cols-4">
              {stats.map((s) => (
                <StatCounter key={s.label} value={s.value} label={s.label} inView={statsInView} />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
