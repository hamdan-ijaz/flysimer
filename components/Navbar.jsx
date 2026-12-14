import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/router'
import { Menu, X, ChevronDown, LogOut } from 'lucide-react'
import Logo from './Logo.jsx'
import { useAuth } from '../context/AuthContext.jsx'

const navLinks = [
  { label: 'Home', to: '/' },
  { label: 'eSIM Plans', to: '/plans' },
  { label: 'Countries', to: '/countries' },
  { label: 'Regions', to: '/regions' },
  { label: 'How It Works', to: '/how-it-works' },
  { label: 'About Us', to: '/about' },
  { label: 'Blog', to: '/blog' },
  { label: 'Contact', to: '/contact' },
]

function isActiveLink(pathname, to) {
  if (to === '/') return pathname === '/'
  return pathname === to || pathname.startsWith(`${to}/`)
}

function initials(name) {
  return (name ?? '')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('')
}

function Avatar({ user, sizeClass = 'h-8 w-8' }) {
  if (user.avatar_url) {
    // eslint-disable-next-line @next/next/no-img-element
    return (
      <img
        src={user.avatar_url}
        alt={user.name}
        referrerPolicy="no-referrer"
        className={`${sizeClass} rounded-full object-cover`}
      />
    )
  }
  return (
    <span
      className={`flex ${sizeClass} items-center justify-center rounded-full bg-purple-bright/20 text-sm font-semibold text-purple-bright`}
    >
      {initials(user.name)}
    </span>
  )
}

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)
  const profileMenuRef = useRef(null)
  const { user, logout } = useAuth()
  const router = useRouter()
  const pathname = router.pathname === '/[slug]' ? router.asPath : router.pathname

  const handleLogout = async () => {
    await logout()
    router.push('/')
  }

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [open])

  useEffect(() => {
    if (!profileOpen) return
    const onClickOutside = (event) => {
      if (profileMenuRef.current && !profileMenuRef.current.contains(event.target)) {
        setProfileOpen(false)
      }
    }
    document.addEventListener('mousedown', onClickOutside)
    return () => document.removeEventListener('mousedown', onClickOutside)
  }, [profileOpen])

  return (
    <>
      <header
        className={`sticky top-0 z-50 w-full border-b transition-all duration-300 ${
          scrolled
            ? 'border-border bg-bg-primary/80 backdrop-blur-lg'
            : 'border-transparent bg-transparent'
        }`}
      >
        <div className="container-app flex h-[76px] items-center justify-between">
          <Logo />

          <nav className="hidden items-center gap-5 xl:flex">
            {navLinks.map((link) => (
              <Link
                key={link.to}
                href={link.to}
                className={`text-[14px] font-medium transition-colors duration-300 ${
                  isActiveLink(pathname, link.to) ? 'text-purple-bright' : 'text-text-secondary hover:text-text-main'
                }`}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="hidden items-center gap-3 xl:flex">
            <button className="flex items-center gap-1 text-sm font-medium text-text-secondary transition-colors hover:text-text-main">
              USD ($)
              <ChevronDown size={14} />
            </button>
            {user ? (
              <div className="relative" ref={profileMenuRef}>
                <button
                  onClick={() => setProfileOpen((v) => !v)}
                  className="flex items-center gap-2 rounded-full border border-border p-1 pr-3 transition-all duration-300 hover:border-purple-bright/60 hover:bg-white/5"
                >
                  <Avatar user={user} />
                  <span className="text-sm font-medium text-text-secondary">
                    {user.name?.split(' ')[0]}
                  </span>
                  <ChevronDown
                    size={14}
                    className={`text-text-secondary transition-transform duration-200 ${
                      profileOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {profileOpen && (
                  <div className="absolute right-0 top-[calc(100%+8px)] w-60 overflow-hidden rounded-2xl border border-border bg-bg-secondary shadow-xl">
                    <div className="flex items-center gap-3 border-b border-border px-4 py-3">
                      <Avatar user={user} sizeClass="h-10 w-10" />
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-text-main">{user.name}</p>
                        <p className="truncate text-xs text-text-secondary">{user.email}</p>
                      </div>
                    </div>
                    <button
                      onClick={() => {
                        setProfileOpen(false)
                        handleLogout()
                      }}
                      className="flex w-full items-center gap-2 px-4 py-3 text-sm font-medium text-text-secondary transition-colors hover:bg-white/5 hover:text-text-main"
                    >
                      <LogOut size={14} /> Logout
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Link
                href="/login"
                className="rounded-full border border-border px-5 py-2.5 text-sm font-semibold text-text-main transition-all duration-300 hover:border-purple-bright/60 hover:bg-white/5"
              >
                Login
              </Link>
            )}
            <Link href="/plans" className="btn-primary !px-5 !py-2.5">
              Get an eSIM
            </Link>
          </div>

          <button
            className="flex h-10 w-10 items-center justify-center rounded-full border border-border text-text-main xl:hidden"
            onClick={() => setOpen(true)}
            aria-label="Open menu"
          >
            <Menu size={20} />
          </button>
        </div>
      </header>

      <div
        className={`fixed inset-0 z-[60] transition-all duration-300 xl:hidden ${
          open ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0'
        }`}
      >
        <div
          className="absolute inset-0 bg-black/60 backdrop-blur-sm"
          onClick={() => setOpen(false)}
        />
        <div
          className={`absolute right-0 top-0 flex h-full w-[85%] max-w-sm flex-col bg-bg-secondary border-l border-border shadow-2xl transition-transform duration-400 ease-out ${
            open ? 'translate-x-0' : 'translate-x-full'
          }`}
        >
          <div className="flex items-center justify-between px-5 py-6 border-b border-border">
            <Logo />
            <button
              className="flex h-10 w-10 items-center justify-center rounded-full border border-border text-text-main"
              onClick={() => setOpen(false)}
              aria-label="Close menu"
            >
              <X size={20} />
            </button>
          </div>

          <nav className="flex flex-1 flex-col gap-1 overflow-y-auto px-5 py-6">
            {navLinks.map((link) => (
              <Link
                key={link.to}
                href={link.to}
                onClick={() => setOpen(false)}
                className={`rounded-xl px-4 py-3.5 text-[15px] font-medium transition-colors duration-300 ${
                  isActiveLink(pathname, link.to)
                    ? 'bg-white/5 text-purple-bright'
                    : 'text-text-secondary hover:bg-white/5 hover:text-text-main'
                }`}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="flex flex-col gap-3 border-t border-border px-5 py-6">
            {user ? (
              <>
                <div className="flex items-center gap-3 rounded-xl border border-border px-4 py-3">
                  <Avatar user={user} sizeClass="h-10 w-10" />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-text-main">{user.name}</p>
                    <p className="truncate text-xs text-text-secondary">{user.email}</p>
                  </div>
                </div>
                <button
                  onClick={() => {
                    setOpen(false)
                    handleLogout()
                  }}
                  className="flex items-center justify-center gap-1.5 rounded-full border border-border px-5 py-3 text-center text-sm font-semibold text-text-main"
                >
                  <LogOut size={14} /> Logout
                </button>
              </>
            ) : (
              <Link
                href="/login"
                onClick={() => setOpen(false)}
                className="rounded-full border border-border px-5 py-3 text-center text-sm font-semibold text-text-main"
              >
                Login
              </Link>
            )}
            <Link
              href="/plans"
              onClick={() => setOpen(false)}
              className="btn-primary w-full"
            >
              Get an eSIM
            </Link>
          </div>
        </div>
      </div>
    </>
  )
}
