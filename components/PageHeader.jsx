export default function PageHeader({ eyebrow, title, description }) {
  return (
    <section className="relative overflow-hidden border-b border-border bg-bg-primary pt-16 pb-14 md:pt-20 md:pb-16">
      <div className="pointer-events-none absolute -right-40 -top-40 h-96 w-96 rounded-full bg-brand-gradient-radial opacity-20 blur-3xl" />
      <div className="pointer-events-none absolute -left-40 bottom-0 h-72 w-72 rounded-full bg-purple/10 blur-3xl" />
      <div className="container-app relative">
        {eyebrow && <p className="eyebrow mb-4 animate-fadeUp">{eyebrow}</p>}
        <h1 className="animate-fadeUp text-3xl font-extrabold tracking-tight text-text-main sm:text-4xl md:text-5xl">
          {title}
        </h1>
        {description && (
          <p className="mt-4 max-w-2xl animate-fadeUp text-sm leading-relaxed text-text-secondary md:text-base">
            {description}
          </p>
        )}
      </div>
    </section>
  )
}
