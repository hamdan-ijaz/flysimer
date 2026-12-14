import { useEffect } from 'react'
import { useRouter } from 'next/router'
import Navbar from './Navbar.jsx'
import Footer from './Footer.jsx'
import RouteProgressBar from './RouteProgressBar.jsx'

export default function Layout({ children }) {
  const router = useRouter()

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [router.asPath])

  const isAdmin = router.pathname.startsWith('/admin')

  if (isAdmin) {
    return (
      <>
        <RouteProgressBar />
        {children}
      </>
    )
  }

  return (
    <div className="flex min-h-screen flex-col bg-bg-primary">
      <RouteProgressBar />
      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  )
}
