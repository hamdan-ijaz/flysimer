import Link from 'next/link'
import { ChevronRight, Home } from 'lucide-react'

/**
 * items: [{ label, to }] — the last item renders as plain text (current page).
 */
export default function Breadcrumb({ items }) {
  return (
    <nav aria-label="Breadcrumb" className="border-b border-border bg-bg-primary">
      <div className="container-app flex items-center gap-1.5 overflow-x-auto py-4 text-xs">
        <Link href="/" className="flex shrink-0 items-center gap-1 text-text-muted transition-colors hover:text-text-main">
          <Home size={13} />
        </Link>
        {items.map((item, i) => {
          const isLast = i === items.length - 1
          return (
            <span key={i} className="flex shrink-0 items-center gap-1.5">
              <ChevronRight size={12} className="text-text-muted/60" />
              {isLast || !item.to ? (
                <span className="max-w-[220px] truncate font-medium text-text-secondary" aria-current="page">
                  {item.label}
                </span>
              ) : (
                <Link href={item.to} className="text-text-muted transition-colors hover:text-text-main">
                  {item.label}
                </Link>
              )}
            </span>
          )
        })}
      </div>
    </nav>
  )
}
