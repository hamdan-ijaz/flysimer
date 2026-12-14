import { ListChecks, QrCode, Wifi } from 'lucide-react'

const steps = [
  { num: '01', icon: ListChecks, title: 'Choose Plan', desc: 'Select a data plan that suits your trip.' },
  { num: '02', icon: QrCode, title: 'Scan QR Code', desc: 'Scan the QR code we send you.' },
  { num: '03', icon: Wifi, title: 'Connect', desc: 'Enjoy instant internet wherever you go.' },
]

export default function HowItWorks() {
  return (
    <section className="card-base p-6 md:p-8">
      <div className="mb-8 flex items-center justify-between">
        <h2 className="text-xl font-bold text-text-main">How eSIM Works?</h2>
      </div>

      <div className="relative flex flex-col gap-10 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
        <div className="pointer-events-none absolute left-6 right-6 top-6 hidden border-t-2 border-dashed border-border sm:block" />
        {steps.map((s) => (
          <div key={s.num} className="relative z-10 flex flex-1 flex-col items-center text-center sm:items-center">
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-brand-gradient text-white shadow-glow-sm">
              <s.icon size={20} />
            </span>
            <p className="mt-4 text-sm font-bold text-text-main">{s.title}</p>
            <p className="mt-1.5 max-w-[160px] text-xs leading-relaxed text-text-muted">{s.desc}</p>
          </div>
        ))}
      </div>
    </section>
  )
}
