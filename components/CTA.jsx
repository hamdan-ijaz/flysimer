import Link from 'next/link'
import { ArrowRight } from 'lucide-react'

export default function CTA() {
  return (
    <section className="container-app">
      <div className="relative overflow-hidden rounded-card bg-brand-gradient px-6 py-12 md:px-14 md:py-16">
        <div className="pointer-events-none absolute -left-16 -top-16 h-56 w-56 rounded-full border border-white/10 bg-white/5" />
        <div className="pointer-events-none absolute -right-10 bottom-0 h-72 w-72 rounded-capsule bg-white/10 blur-2xl" />
        <div className="pointer-events-none absolute right-16 top-1/2 hidden h-40 w-24 -translate-y-1/2 rounded-capsule bg-white/10 md:block" />

        <div className="relative flex flex-col items-start justify-between gap-8 md:flex-row md:items-center">
          <div className="max-w-lg">
            <h2 className="text-2xl font-extrabold tracking-tight text-white md:text-3xl">
              Ready to stay connected?
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-white/85 md:text-base">
              Join thousands of travelers using Flysimer to stay connected worldwide.
            </p>
          </div>
          <Link href="/plans" className="btn-white shrink-0">
            Explore eSIM Plans <ArrowRight size={16} />
          </Link>
        </div>
      </div>
    </section>
  )
}
