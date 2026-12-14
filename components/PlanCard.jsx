import { useRouter } from 'next/router'
import { Wifi, Zap, Signal } from 'lucide-react'

export default function PlanCard({ plan, compact = false }) {
  const active = plan.popular
  const router = useRouter()

  const handleBuyNow = () => {
    router.push(`/checkout/${plan.id}`)
  }

  return (
    <div
      className={`relative flex flex-col rounded-card border transition-all duration-300 ${compact ? 'p-4' : 'p-6'} ${
        active
          ? 'border-transparent bg-brand-gradient shadow-glow'
          : 'border-border bg-card hover:border-purple-bright/40 hover:bg-card-hover hover:shadow-glow-sm'
      }`}
    >
      {active && (
        <span className="absolute -top-3 right-4 rounded-full bg-white px-3 py-1 text-[11px] font-bold uppercase tracking-wide text-purple">
          Popular
        </span>
      )}

      <p className={`text-sm font-semibold ${active ? 'text-white/90' : 'text-text-secondary'}`}>
        {plan.name}
      </p>
      <p className={`mt-2 font-extrabold tracking-tight ${compact ? 'text-2xl' : 'text-3xl'} ${active ? 'text-white' : 'text-text-main'}`}>
        {plan.data}
      </p>
      <p className={`mt-1 text-sm ${active ? 'text-white/80' : 'text-text-muted'}`}>{plan.validity}</p>

      {!compact && (
        <div className={`mt-4 flex flex-wrap gap-x-4 gap-y-1.5 text-xs ${active ? 'text-white/80' : 'text-text-muted'}`}>
          <span className="flex items-center gap-1"><Signal size={12} /> {plan.network}</span>
          <span className="flex items-center gap-1"><Wifi size={12} /> Hotspot</span>
          <span className="flex items-center gap-1"><Zap size={12} /> {plan.activation}</span>
        </div>
      )}

      <div className={`mt-6 flex flex-wrap items-end justify-between gap-2 border-t pt-5 ${active ? 'border-white/20' : 'border-border'}`}>
        <p className={`font-extrabold ${compact ? 'text-xl' : 'text-2xl'} ${active ? 'text-white' : 'text-text-main'}`}>
          ${plan.price}
        </p>
        <button
          type="button"
          onClick={handleBuyNow}
          className={`flex items-center gap-1.5 whitespace-nowrap rounded-full font-semibold transition-all duration-300 ${compact ? 'px-3.5 py-2 text-xs' : 'px-5 py-2.5 text-sm'} ${
            active
              ? 'bg-white text-purple hover:bg-white/90'
              : 'border border-border bg-white/5 text-text-main hover:border-purple-bright/60 hover:bg-white/10'
          }`}
        >
          Buy Now
        </button>
      </div>
    </div>
  )
}
