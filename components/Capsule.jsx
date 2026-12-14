import Image from 'next/image'

export default function Capsule({ image, label, sub, size = 'side', className = '', position = 'center' }) {
  const sizes = {
    side: 'w-[230px] h-[540px]',
    center: 'w-[250px] h-[580px]',
  }

  return (
    <div
      // No entrance animation - these are large, above-the-fold images right
      // next to the hero heading (see the LCP comment in Hero.jsx). A
      // staggered fade-in (was: animate-fadeUp + up to 300ms delay, 700ms
      // duration) kept them near-invisible for up to a second after load,
      // which Lighthouse's Speed Index measures as slow visual progress even
      // though FCP/LCP/TBT are unaffected.
      className={`group relative z-20 shrink-0 overflow-hidden rounded-capsule border-[3px] border-white/90 shadow-soft transition-all duration-400 hover:shadow-glow ${sizes[size]} ${className}`}
    >
      <Image
        src={image}
        alt={label}
        fill
        sizes="250px"
        className="object-cover"
        style={{ objectPosition: position }}
      />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-black/10 to-black/0" />
      <div className="pointer-events-none absolute inset-0 rounded-capsule opacity-0 shadow-[inset_0_0_60px_10px_rgba(112,103,255,0.5)] transition-opacity duration-400 group-hover:opacity-100" />
      <div className="absolute inset-x-0 bottom-5 flex flex-col items-center gap-1.5 px-3 text-center">
        <span className="pill-label">{label}</span>
        <span className="text-xs font-medium text-white/85">{sub}</span>
      </div>
    </div>
  )
}
