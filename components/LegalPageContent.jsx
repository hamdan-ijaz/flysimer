import Seo from './Seo.jsx'
import Breadcrumb from './Breadcrumb.jsx'

export default function LegalPageContent({ label, path, page }) {
  const updated = page?.updated_at
    ? new Date(page.updated_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })
    : ''

  return (
    <>
      <Seo title={label} description={`${label} for flysimer eSIM data plans.`} path={path} />
      <Breadcrumb items={[{ label }]} />
      <section className="relative overflow-hidden border-b border-border">
        <div className="pointer-events-none absolute -top-40 left-1/2 h-96 w-[42rem] -translate-x-1/2 rounded-full bg-brand-gradient-radial opacity-20 blur-[120px]" />
        <div className="container-app relative py-16 md:py-24">
          {page ? (
            <>
              <h1 className="section-heading text-4xl md:text-6xl">{page.title}</h1>
              <p className="mt-3 font-mono text-xs text-text-muted">Last updated {updated}</p>
              <div
                className="legal-content mt-10 rounded-card border border-border bg-card p-6 md:p-10"
                dangerouslySetInnerHTML={{ __html: page.content }}
              />
            </>
          ) : (
            <p className="text-sm text-text-muted">This page isn&apos;t available right now.</p>
          )}
        </div>
      </section>
    </>
  )
}
