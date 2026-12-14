import Image from 'next/image'
import { Wifi, CheckCircle2 } from 'lucide-react'

export default function EsimCard({ className = '' }) {
  return (
    <div
      className={`relative mx-auto w-full max-w-sm overflow-hidden rounded-[28px] border border-white/10 bg-gradient-to-br from-[#151D2D] to-[#0B0F1A] p-6 shadow-glow ${className}`}
    >
      <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-brand-gradient-radial opacity-30 blur-2xl" />

      <div className="relative flex items-center justify-between">
        <span className="font-display text-sm font-extrabold tracking-tight text-white">flysimer</span>
        <span className="flex items-center gap-1.5 rounded-full bg-success/15 px-3 py-1 text-[11px] font-semibold text-success">
          <CheckCircle2 size={12} /> Ready to Scan
        </span>
      </div>

      <div className="relative mt-6 flex justify-center">
        <div className="rounded-2xl bg-white p-3 shadow-soft">
          <Image src="/images/esim-qr-code.png" alt="eSIM activation QR code" width={160} height={160} className="h-40 w-40" />
        </div>
      </div>

      <div className="relative mt-6 flex items-center justify-between border-t border-white/10 pt-5 text-sm">
        <div>
          <p className="text-[11px] text-text-muted">Plan</p>
          <p className="font-semibold text-white">Japan · 10GB · 30 Days</p>
        </div>
        <span className="flex items-center gap-1.5 text-xs font-medium text-text-secondary">
          <Wifi size={13} /> 4G/5G
        </span>
      </div>

      <p className="relative mt-4 text-center text-[11px] text-text-muted">
        Scan in Settings → Cellular → Add eSIM
      </p>
    </div>
  )
}
