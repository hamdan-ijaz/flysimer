export function SkeletonBlock({ className = '' }) {
  return <div className={`animate-pulse rounded-lg bg-white/[0.06] ${className}`} />
}

export function CountryCardSkeleton() {
  return (
    <div className="h-72 animate-pulse overflow-hidden rounded-card border border-border bg-card">
      <div className="h-full w-full bg-white/[0.04]" />
    </div>
  )
}

export function PlanCardSkeleton({ compact = false }) {
  return (
    <div className={`flex flex-col rounded-card border border-border bg-card ${compact ? 'p-4' : 'p-6'}`}>
      <SkeletonBlock className="h-3.5 w-24" />
      <SkeletonBlock className={`mt-3 ${compact ? 'h-7 w-20' : 'h-9 w-24'}`} />
      <SkeletonBlock className="mt-2 h-3 w-16" />
      {!compact && (
        <div className="mt-4 flex gap-3">
          <SkeletonBlock className="h-3 w-14" />
          <SkeletonBlock className="h-3 w-14" />
          <SkeletonBlock className="h-3 w-14" />
        </div>
      )}
      <div className="mt-6 flex items-end justify-between border-t border-border pt-5">
        <SkeletonBlock className={`${compact ? 'h-6 w-14' : 'h-7 w-16'}`} />
        <SkeletonBlock className={`rounded-full ${compact ? 'h-8 w-20' : 'h-10 w-24'}`} />
      </div>
    </div>
  )
}

export function BlogCardSkeleton() {
  return (
    <div className="flex flex-col overflow-hidden rounded-card border border-border bg-card">
      <SkeletonBlock className="h-44 w-full rounded-none" />
      <div className="flex flex-1 flex-col gap-3 p-6">
        <SkeletonBlock className="h-3 w-20" />
        <SkeletonBlock className="h-4 w-full" />
        <SkeletonBlock className="h-4 w-2/3" />
        <SkeletonBlock className="mt-auto h-3 w-24" />
      </div>
    </div>
  )
}

export function RegionCardSkeleton() {
  return (
    <div className="flex items-center gap-4 rounded-card border border-border bg-card p-3">
      <SkeletonBlock className="h-16 w-16 shrink-0 rounded-2xl" />
      <div className="flex-1">
        <SkeletonBlock className="h-4 w-24" />
        <SkeletonBlock className="mt-2 h-3 w-16" />
      </div>
    </div>
  )
}

export function RegionPageCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-card border border-border bg-card">
      <SkeletonBlock className="h-44 w-full rounded-none" />
      <div className="flex flex-col gap-3 p-6">
        <SkeletonBlock className="h-4 w-28" />
        <SkeletonBlock className="h-3 w-20" />
        <div className="mt-2 flex items-center justify-between border-t border-border pt-4">
          <SkeletonBlock className="h-5 w-14" />
          <SkeletonBlock className="h-8 w-24 rounded-full" />
        </div>
      </div>
    </div>
  )
}

export function DetailHeroSkeleton() {
  return (
    <div className="border-b border-border bg-bg-secondary">
      <div className="container-app flex min-h-[380px] flex-col justify-end gap-3 py-14 md:min-h-[440px]">
        <SkeletonBlock className="h-3 w-40" />
        <SkeletonBlock className="h-12 w-72" />
        <SkeletonBlock className="h-4 w-40" />
      </div>
    </div>
  )
}

export function CardGridSkeleton({ count = 8, columns = 'sm:grid-cols-2 lg:grid-cols-4', Card = CountryCardSkeleton }) {
  return (
    <div className={`grid grid-cols-1 gap-5 ${columns}`}>
      {Array.from({ length: count }).map((_, i) => (
        <Card key={i} />
      ))}
    </div>
  )
}
