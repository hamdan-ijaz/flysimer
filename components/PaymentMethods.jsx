const methods = [
  {
    name: 'Google Pay',
    icon: (
      <svg width="26" height="26" viewBox="0 0 24 24" fill="none">
        <path d="M12 12.24c0-.85-.08-1.47-.24-2.11H12v-.02H4.9v3.99h4.06c-.16.98-.65 1.72-1.34 2.23v1.85h2.16c1.27-1.17 2-2.9 2-4.94Z" fill="#4285F4" />
        <path d="M12 21c1.62 0 2.98-.54 3.98-1.46l-2.16-1.85c-.6.4-1.36.63-1.82.63-1.4 0-2.59-.94-3.02-2.21H6.75v1.9C7.74 19.89 9.72 21 12 21Z" fill="#34A853" />
        <path d="M8.98 15.11a3.6 3.6 0 0 1 0-2.22v-1.9H6.75a6.98 6.98 0 0 0 0 6.02l2.23-1.9Z" fill="#FBBC05" />
        <path d="M12 8.68c.9 0 1.7.31 2.34.92l1.75-1.75C15 6.7 13.63 6 12 6c-2.28 0-4.26 1.11-5.25 3.01l2.23 1.9c.43-1.27 1.62-2.23 3.02-2.23Z" fill="#EA4335" />
      </svg>
    ),
  },
  {
    name: 'Mastercard',
    icon: (
      <svg width="30" height="20" viewBox="0 0 30 20" fill="none">
        <circle cx="11" cy="10" r="9" fill="#EB001B" />
        <circle cx="19" cy="10" r="9" fill="#F79E1B" fillOpacity="0.85" />
      </svg>
    ),
  },
  {
    name: 'VISA',
    icon: <span className="font-display text-lg font-extrabold italic tracking-tight text-[#6B88F0]">VISA</span>,
    hideLabel: true,
  },
  {
    name: 'Apple Pay',
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
        <path d="M16.36 1.44c-.94.06-2.07.66-2.72 1.44-.6.7-1.1 1.79-.9 2.85 1.02.03 2.08-.6 2.7-1.4.62-.77 1.06-1.83.92-2.89ZM19.6 17.02c-.29.66-.63 1.29-1.04 1.87-.56.79-1.02 1.34-1.37 1.65-.55.51-1.14.77-1.77.78-.45.01-1-.13-1.63-.42-.63-.29-1.21-.43-1.75-.43-.56 0-1.15.14-1.79.43-.64.29-1.15.44-1.55.45-.6.03-1.2-.24-1.79-.8-.38-.34-.87-.92-1.45-1.73-.63-.87-1.14-1.89-1.55-3.04-.44-1.25-.66-2.46-.66-3.63 0-1.34.29-2.5.87-3.47a5.1 5.1 0 0 1 1.82-1.85 4.9 4.9 0 0 1 2.46-.7c.48 0 1.1.15 1.87.44.77.3 1.27.45 1.49.45.16 0 .71-.17 1.62-.51.86-.32 1.58-.45 2.17-.4 1.61.13 2.82.76 3.63 1.9-1.44.87-2.15 2.09-2.14 3.66.01 1.22.46 2.24 1.34 3.04.4.37.85.66 1.34.87-.11.32-.23.62-.35.94Z" />
      </svg>
    ),
  },
]

export default function PaymentMethods() {
  return (
    <section className="border-y border-border bg-bg-secondary py-8 md:py-10">
      <div className="container-app flex flex-col items-center justify-center gap-6 sm:flex-row sm:justify-between">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-text-muted">
          Secure Payments Accepted Worldwide
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3">
          {methods.map((m) => (
            <div
              key={m.name}
              className="flex items-center gap-2.5 rounded-2xl border border-border bg-white/[0.04] px-4 py-2.5 transition-all duration-300 hover:border-purple-bright/40 hover:bg-white/[0.07]"
            >
              <span className="flex h-6 w-8 items-center justify-center text-text-main">{m.icon}</span>
              {!m.hideLabel && <span className="text-xs font-semibold text-text-secondary">{m.name}</span>}
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
