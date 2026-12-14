import { useEffect } from 'react'
import { useRouter } from 'next/router'
import Link from 'next/link'
import {
  LayoutDashboard, Newspaper, FileText, Mail, ShoppingBag, LogOut,
  Globe, Package, Users, Webhook, Settings,
} from 'lucide-react'
import { useAuth } from '../../context/AuthContext.jsx'
import Logo from '../Logo.jsx'

const NAV = [
  { href: '/admin', label: 'Dashboard', icon: LayoutDashboard, exact: true },
  { href: '/admin/blog', label: 'Blog', icon: Newspaper },
  { href: '/admin/pages', label: 'Pages', icon: FileText },
  { href: '/admin/messages', label: 'Messages', icon: Mail },
  { href: '/admin/orders', label: 'Orders', icon: ShoppingBag },
  { href: '/admin/countries', label: 'Countries', icon: Globe },
  { href: '/admin/packages', label: 'Packages', icon: Package },
  { href: '/admin/users', label: 'Users', icon: Users },
  { href: '/admin/webhooks', label: 'Webhooks', icon: Webhook },
  { href: '/admin/system', label: 'System', icon: Settings },
]

export default function AdminLayout({ children }) {
  const router = useRouter()
  const { user, loading, isAuthenticated, logout } = useAuth()

  const authorized = isAuthenticated && !!user?.is_admin

  useEffect(() => {
    if (loading) return
    if (!authorized) {
      router.replace(`/admin/login?from=${encodeURIComponent(router.asPath)}`)
    }
  }, [loading, authorized, router])

  if (loading || !authorized) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-bg-primary">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-purple-bright border-t-transparent" />
      </div>
    )
  }

  const handleLogout = async () => {
    await logout()
    router.push('/login')
  }

  return (
    <div className="flex min-h-screen bg-bg-primary">
      <aside className="flex w-64 flex-col border-r border-border bg-white/[0.02] px-4 py-6">
        <div className="mb-8 px-2">
          <Logo />
        </div>
        <nav className="flex flex-1 flex-col gap-1">
          {NAV.map(({ href, label, icon: Icon, exact }) => {
            const active = exact ? router.pathname === href : router.pathname.startsWith(href)
            return (
              <Link
                key={href}
                href={href}
                className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
                  active
                    ? 'bg-brand-gradient text-white'
                    : 'text-text-secondary hover:bg-white/5 hover:text-text-main'
                }`}
              >
                <Icon size={17} />
                {label}
              </Link>
            )
          })}
        </nav>
        <div className="mt-auto border-t border-border pt-4">
          <p className="truncate px-3 text-xs text-text-muted">{user?.email}</p>
          <button
            onClick={handleLogout}
            className="mt-2 flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-text-secondary transition-colors hover:bg-white/5 hover:text-text-main"
          >
            <LogOut size={17} />
            Logout
          </button>
        </div>
      </aside>
      <main className="flex-1 overflow-y-auto px-8 py-8">{children}</main>
    </div>
  )
}
