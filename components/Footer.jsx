import { useState } from 'react'
import Link from 'next/link'
import { Facebook, Twitter, Instagram, Linkedin, ArrowRight } from 'lucide-react'
import Logo from './Logo.jsx'

const columns = [
  {
    title: 'Products',
    links: [
      { label: 'eSIM Plans', to: '/plans' },
      { label: 'Countries', to: '/countries' },
      { label: 'Regions', to: '/regions' },
      { label: 'Global Coverage', to: '/how-it-works' },
      { label: 'How It Works', to: '/how-it-works' },
    ],
  },
  {
    title: 'Company',
    links: [
      { label: 'About Us', to: '/about' },
      { label: 'Blog', to: '/blog' },
      { label: 'Careers', to: '/about' },
      { label: 'Contact Us', to: '/contact' },
    ],
  },
  {
    title: 'Support',
    links: [
      { label: 'Help Center', to: '/faq' },
      { label: 'FAQs', to: '/faq' },
      { label: 'Contact Support', to: '/contact' },
      { label: 'Terms & Conditions', to: '/terms-conditions' },
      { label: 'Privacy Policy', to: '/privacy-policy' },
      { label: 'Refund Policy', to: '/refund-policy' },
    ],
  },
]

const socialLinks = [
  { Icon: Facebook, name: 'Facebook' },
  { Icon: Twitter, name: 'Twitter' },
  { Icon: Instagram, name: 'Instagram' },
  { Icon: Linkedin, name: 'LinkedIn' },
]

export default function Footer() {
  const [email, setEmail] = useState('')
  const [sent, setSent] = useState(false)

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!email) return
    setSent(true)
    setEmail('')
  }

  return (
    <footer className="border-t border-border bg-bg-secondary">
      <div className="container-app py-14 md:py-16">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-[1.3fr_0.8fr_0.8fr_0.8fr_1.1fr]">
          <div>
            <Logo />
            <p className="mt-5 max-w-xs text-sm leading-relaxed text-text-muted">
              Stay connected anywhere in the world with affordable eSIM data plans. Instant. Easy. Reliable.
            </p>
            <div className="mt-6 flex items-center gap-3">
              {socialLinks.map(({ Icon, name }) => (
                <a
                  key={name}
                  href="#"
                  onClick={(e) => e.preventDefault()}
                  aria-label={name}
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-border text-text-secondary transition-all duration-300 hover:border-purple-bright/60 hover:text-text-main"
                >
                  <Icon size={15} />
                </a>
              ))}
            </div>
          </div>

          {columns.map((col) => (
            <div key={col.title}>
              <p className="text-sm font-semibold text-text-main">{col.title}</p>
              <ul className="mt-4 flex flex-col gap-2.5">
                {col.links.map((l) => (
                  <li key={l.label}>
                    <Link href={l.to} className="link-underline text-sm">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          <div>
            <p className="text-sm font-semibold text-text-main">Newsletter</p>
            <p className="mt-4 text-sm leading-relaxed text-text-muted">
              Get the latest travel updates and offers.
            </p>
            <form onSubmit={handleSubmit} className="mt-4 flex items-center gap-2 rounded-full border border-border bg-white/5 p-1.5 pl-4">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                className="w-full bg-transparent text-sm text-text-main placeholder:text-text-muted outline-none"
              />
              <button
                type="submit"
                aria-label="Subscribe"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-gradient text-white"
              >
                <ArrowRight size={15} />
              </button>
            </form>
            {sent && <p className="mt-2 text-xs text-success">Thanks for subscribing!</p>}
          </div>
        </div>

        <div className="mt-14 flex flex-col items-center justify-between gap-6 border-t border-border pt-8 md:flex-row">
          <p className="text-xs text-text-muted">© 2026 flysimer. All rights reserved.</p>
          <div className="flex flex-wrap items-center justify-center gap-5 opacity-80">
            <span className="text-xs font-semibold text-text-secondary">G Pay</span>
            <span className="text-xs font-semibold text-text-secondary">Mastercard</span>
            <span className="text-xs font-semibold text-text-secondary">VISA</span>
            <span className="text-xs font-semibold text-text-secondary">Apple Pay</span>
          </div>
        </div>
      </div>
    </footer>
  )
}
