import Link from 'next/link'
import Image from 'next/image'
import { ArrowUpRight } from 'lucide-react'

export default function RegionCard({ region, large = false }) {
  return (
    <Link
      href={`/regions/${region.slug}`}
      className="card-base card-hover group flex items-center gap-4 overflow-hidden p-3"
    >
      <div className={`relative shrink-0 overflow-hidden rounded-2xl ${large ? 'h-20 w-20' : 'h-16 w-16'}`}>
        <Image
          src={region.image}
          alt={region.name}
          fill
          loading="lazy"
          sizes="80px"
          className="object-cover"
        />
      </div>
      <div className="flex-1">
        <p className="font-semibold text-text-main">{region.name}</p>
        <p className="text-xs text-text-muted">{region.countryLabel}</p>
      </div>
      <ArrowUpRight
        size={18}
        className="mr-2 shrink-0 text-text-muted transition-colors duration-300 group-hover:text-purple-bright"
      />
    </Link>
  )
}
