import Link from 'next/link'
import Image from 'next/image'
import { Wifi } from 'lucide-react'

export default function CountryCard({ country }) {
  return (
    <Link
      href={`/${country.slug}`}
      className="group relative flex h-72 flex-col justify-end overflow-hidden rounded-card border border-border transition-all duration-300 hover:border-purple-bright/40 hover:shadow-glow-sm"
    >
      <Image
        src={country.image}
        alt={country.name}
        fill
        loading="lazy"
        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
        className="object-cover"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-bg-primary via-bg-primary/55 to-bg-primary/5 transition-colors duration-300 group-hover:from-bg-primary/95" />

      <Image
        src={country.flag}
        alt=""
        width={36}
        height={36}
        loading="lazy"
        unoptimized
        className="absolute top-4 left-4 h-9 w-9 rounded-full border-2 border-white/30 object-cover shadow-soft"
      />

      <div className="relative flex flex-col p-5">
        <p className="font-semibold text-white">{country.name}</p>
        <div className="mt-1.5 flex items-center gap-3 text-xs text-white/70">
          <span className="flex items-center gap-1"><Wifi size={12} /> {country.coverage}</span>
          <span>{country.networks} Plans</span>
        </div>
        <div className="mt-4 flex items-end justify-between">
          <div>
            <p className="text-[11px] text-white/60">From</p>
            <p className="text-lg font-bold text-white">{country.startingPrice}</p>
          </div>
          <span className="rounded-full border border-white/25 bg-white/10 px-4 py-2 text-xs font-semibold text-white backdrop-blur-sm transition-all duration-300 group-hover:border-purple-bright/60 group-hover:bg-white/20">
            View Plans
          </span>
        </div>
      </div>
    </Link>
  )
}
