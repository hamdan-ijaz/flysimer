import Link from 'next/link'
import { Home, ArrowRight } from 'lucide-react'

export default function NotFound() {
  return (
    <section className="relative flex min-h-[calc(100vh-77px)] flex-col items-center justify-center overflow-hidden px-5 py-20 text-center">
      <div className="pointer-events-none absolute -right-32 top-10 h-96 w-96 rounded-full bg-brand-gradient-radial opacity-25 blur-3xl" />
      <div className="pointer-events-none absolute -left-32 bottom-10 h-80 w-80 rounded-full bg-purple/10 blur-3xl" />

      <p className="relative bg-brand-gradient bg-clip-text text-[96px] font-extrabold leading-none text-transparent md:text-[140px]">
        404
      </p>
      <h1 className="relative mt-4 text-2xl font-bold text-text-main md:text-3xl">Page not found</h1>
      <p className="relative mt-3 max-w-sm text-sm text-text-muted">
        The page you're looking for doesn't exist or may have been moved.
      </p>
      <div className="relative mt-8 flex flex-wrap items-center justify-center gap-3">
        <Link href="/" className="btn-primary">
          <Home size={15} /> Back to Home
        </Link>
        <Link href="/plans" className="btn-secondary">
          Explore Plans <ArrowRight size={15} />
        </Link>
      </div>
    </section>
  )
}
