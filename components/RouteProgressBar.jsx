import { useEffect, useState } from 'react'
import { useRouter } from 'next/router'

// Dev mode compiles each page on first visit (can take a couple seconds) -
// production builds are pre-built so this is near-instant there, but a
// progress indicator makes either case feel responsive instead of looking
// like the click did nothing.
export default function RouteProgressBar() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    const start = () => setLoading(true)
    const done = () => setLoading(false)

    router.events.on('routeChangeStart', start)
    router.events.on('routeChangeComplete', done)
    router.events.on('routeChangeError', done)

    return () => {
      router.events.off('routeChangeStart', start)
      router.events.off('routeChangeComplete', done)
      router.events.off('routeChangeError', done)
    }
  }, [router])

  if (!loading) return null

  return (
    <div className="fixed left-0 top-0 z-[100] h-[3px] w-full overflow-hidden bg-transparent">
      <div className="h-full w-1/3 animate-[routeProgress_1s_ease-in-out_infinite] bg-brand-gradient" />
      <style jsx>{`
        @keyframes routeProgress {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(300%); }
        }
      `}</style>
    </div>
  )
}
