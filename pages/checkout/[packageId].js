import { useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/router'
import Link from 'next/link'
import Seo from '../../components/Seo.jsx'
import { Wifi, RefreshCw, Globe2, MapPin, ShieldCheck, User, Lock, Loader2 } from 'lucide-react'
import Breadcrumb from '../../components/Breadcrumb.jsx'
import { useAuth } from '../../context/AuthContext.jsx'
import { PackagesApi, CheckoutApi } from '../../lib/api/resources.js'
import { toDollars, toGB } from '../../lib/api/client.js'
import { initPaddle, openInlineCheckout, PADDLE_FRAME_CLASS } from '../../lib/paddle.js'
import useApiData from '../../hooks/useApiData.js'

const WHATSAPP_PATTERN = /^\+?[0-9 \-()]{6,20}$/

function coverageLabel(pkg) {
  if (pkg.type === 'local') return pkg.country_name || pkg.country?.name || 'Local'
  if (pkg.type === 'regional') return pkg.region || 'Regional'
  return 'Global'
}

export default function Checkout() {
  const router = useRouter()
  const { packageId } = router.query
  const id = Number(packageId)
  const { user, isAuthenticated } = useAuth()

  const { data, loading, error } = useApiData(
    () => (Number.isFinite(id) ? PackagesApi.get(id) : Promise.reject(new Error('invalid'))),
    [id],
    { skip: !router.isReady }
  )
  const pkg = data?.data

  if (router.isReady && (!Number.isFinite(id) || error)) {
    if (typeof window !== 'undefined') router.replace('/404')
    return null
  }

  return (
    <>
      <Seo title="Checkout" path={`/checkout/${packageId || ''}`} />
      <Breadcrumb items={[{ label: 'eSIM Plans', to: '/plans' }, { label: 'Checkout' }]} />

      <section className="section-pad">
        <div className="container-app max-w-5xl">
          <h1 className="section-heading">Checkout</h1>
          <p className="mt-2 text-sm text-text-secondary">Enter your details to receive your eSIM QR code.</p>

          <div className="mt-10">
            {loading || !pkg ? (
              <div className="card-base h-64 animate-pulse" />
            ) : !isAuthenticated ? (
              <SignInGate pathname={router.asPath} />
            ) : (
              <CheckoutForm pkg={pkg} user={user} router={router} />
            )}
          </div>
        </div>
      </section>
    </>
  )
}

function SignInGate({ pathname }) {
  return (
    <div className="card-base mx-auto max-w-sm p-8 text-center">
      <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-purple/10 text-purple-bright">
        <Lock size={20} />
      </div>
      <h2 className="mt-4 text-xl font-bold text-text-main">Sign in to continue</h2>
      <p className="mt-1.5 text-sm text-text-muted">
        Create an account (or sign in) to buy this eSIM and receive your QR code.
      </p>
      <div className="mt-6 flex flex-col gap-3">
        <Link href={`/login?from=${encodeURIComponent(pathname)}`} className="btn-primary w-full">
          Sign in
        </Link>
        <Link
          href={`/login?from=${encodeURIComponent(pathname)}&mode=signup`}
          className="text-sm font-medium text-text-secondary hover:text-text-main"
        >
          Create an account
        </Link>
      </div>
    </div>
  )
}

function CheckoutForm({ pkg, user, router }) {
  const [whatsapp, setWhatsapp] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [paddleReady, setPaddleReady] = useState(false)
  const [paddleFailed, setPaddleFailed] = useState(false)
  const [transactionId, setTransactionId] = useState(null)
  const pendingOrder = useRef(null)

  useEffect(() => {
    initPaddle((event) => {
      if (event.name === 'checkout.completed' && pendingOrder.current) {
        const { orderNumber, email } = pendingOrder.current
        router.push(`/success/${orderNumber}?email=${encodeURIComponent(email)}`)
      }
    })
      .then(() => setPaddleReady(true))
      .catch(() => setPaddleFailed(true))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    if (!transactionId) return
    openInlineCheckout(transactionId, user.email)
  }, [transactionId, user.email])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    const trimmed = whatsapp.trim()
    if (trimmed && !WHATSAPP_PATTERN.test(trimmed)) {
      setError('Enter a valid WhatsApp number, or leave it blank.')
      return
    }

    setLoading(true)
    try {
      const res = await CheckoutApi.submit({ package_id: pkg.id, customer_whatsapp: trimmed || undefined })
      pendingOrder.current = { orderNumber: res.data.order_number, email: user.email }
      setTransactionId(res.data.transaction_id)
    } catch (err) {
      setError(err.message || 'Something went wrong. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_360px]">
      <div className="card-base flex flex-col gap-4 p-6">
        <div className="flex items-center gap-3 rounded-2xl bg-white/5 px-4 py-3">
          <User size={16} className="text-text-muted" />
          <div>
            <p className="text-sm text-text-main">{user.name}</p>
            <p className="text-xs text-text-muted">{user.email} — your QR code is sent here</p>
          </div>
        </div>

        {!transactionId && (
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div>
              <label htmlFor="customer_whatsapp" className="mb-1.5 block text-sm text-text-secondary">
                WhatsApp <span className="text-text-muted">(optional)</span>
              </label>
              <input
                id="customer_whatsapp"
                type="tel"
                maxLength={20}
                autoComplete="tel"
                value={whatsapp}
                onChange={(e) => setWhatsapp(e.target.value)}
                placeholder="+1 555 000 0000"
                className="input-base !rounded-2xl"
              />
            </div>

            {error && <p className="text-sm text-red-400">{error}</p>}
            {paddleFailed && <p className="text-sm text-red-400">Could not load the payment provider. Please try again.</p>}

            <button type="submit" disabled={loading || !paddleReady} className="btn-primary mt-2 w-full disabled:opacity-60">
              {loading && <Loader2 size={15} className="animate-spin" />}
              {paddleFailed
                ? 'Payment unavailable'
                : !paddleReady
                ? 'Loading payment…'
                : loading
                ? 'Starting checkout…'
                : `Continue to payment — $${toDollars(pkg.retail_price_cents)}`}
            </button>
          </form>
        )}

        {transactionId && <div className={PADDLE_FRAME_CLASS} />}

        <p className="flex items-center gap-1.5 text-xs text-text-muted">
          <ShieldCheck size={13} />
          Secure payment. Card, Apple Pay, or Google Pay.
        </p>
      </div>

      <div className="card-base h-fit p-6">
        <p className="text-xs font-semibold uppercase tracking-wide text-text-muted">Order summary</p>
        <p className="mt-3 text-lg font-bold text-text-main">{pkg.name}</p>
        <p className="mt-1 text-sm text-text-secondary">
          {toGB(pkg.data_mb)} <span className="text-text-muted">&middot;</span>{' '}
          {pkg.validity_days} Day{pkg.validity_days > 1 ? 's' : ''}
        </p>

        <div className="mt-4 flex flex-wrap gap-2">
          <span className="flex items-center gap-1.5 rounded-full bg-white/5 px-2.5 py-1.5 text-xs text-text-secondary">
            <Wifi size={12} />
            {pkg.has_5g ? '4G/5G' : '4G'}
          </span>
          {pkg.supports_topup && (
            <span className="flex items-center gap-1.5 rounded-full bg-white/5 px-2.5 py-1.5 text-xs text-text-secondary">
              <RefreshCw size={12} />
              Top-up
            </span>
          )}
          <span className="flex items-center gap-1.5 rounded-full bg-white/5 px-2.5 py-1.5 text-xs text-text-secondary">
            {pkg.type === 'local' ? <MapPin size={12} /> : <Globe2 size={12} />}
            {coverageLabel(pkg)}
          </span>
        </div>

        <div className="mt-6 flex items-center justify-between border-t border-border pt-4">
          <span className="text-sm text-text-secondary">Total</span>
          <span className="text-xl font-bold text-text-main">${toDollars(pkg.retail_price_cents)}</span>
        </div>
      </div>
    </div>
  )
}
