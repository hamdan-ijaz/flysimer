import { useEffect, useState } from 'react'
import { useRouter } from 'next/router'
import Link from 'next/link'
import dynamic from 'next/dynamic'
import Seo from '../../components/Seo.jsx'
import { CheckCircle2, Loader2, AlertTriangle, Mail } from 'lucide-react'
import Breadcrumb from '../../components/Breadcrumb.jsx'
import { OrdersApi } from '../../lib/api/resources.js'
import { toGB } from '../../lib/api/client.js'

// QR rendering is canvas/SVG-drawing, browser-only work with no SEO value on
// this page - no reason to pull it into the server bundle at all.
const QRCodeSVG = dynamic(() => import('qrcode.react').then((m) => m.QRCodeSVG), { ssr: false })

const POLL_MS = 3000

export default function OrderSuccess() {
  const router = useRouter()
  const { orderNumber } = router.query
  const email = typeof router.query.email === 'string' ? router.query.email : ''

  const [order, setOrder] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!router.isReady) return
    if (!email) {
      setError("Missing order email — check the link from your confirmation.")
      return
    }

    let cancelled = false
    let timer

    async function poll() {
      try {
        const res = await OrdersApi.get(orderNumber, email)
        if (cancelled) return
        setOrder(res.data)
        if (res.data.provisioning_status === 'pending') {
          timer = setTimeout(poll, POLL_MS)
        }
      } catch {
        if (!cancelled) setError("We couldn't find that order. Double-check the link from your confirmation.")
      }
    }

    poll()
    return () => {
      cancelled = true
      clearTimeout(timer)
    }
  }, [router.isReady, orderNumber, email])

  return (
    <>
      <Seo title="Order confirmed" path={`/success/${orderNumber || ''}`} />
      <Breadcrumb items={[{ label: 'Order confirmed' }]} />
      <section className="section-pad">
        <div className="container-app max-w-lg">
          {error && (
            <div className="card-base p-8 text-center">
              <AlertTriangle size={32} className="mx-auto text-red-400" />
              <p className="mt-4 text-text-main">{error}</p>
            </div>
          )}

          {!error && (!order || order.provisioning_status === 'pending') && (
            <div className="card-base p-8 text-center">
              <Loader2 size={32} className="mx-auto animate-spin text-purple-bright" />
              <p className="mt-4 text-text-main">Setting up your eSIM…</p>
              <p className="mt-1 text-sm text-text-muted">This usually takes a few seconds.</p>
            </div>
          )}

          {!error && order?.provisioning_status === 'failed' && (
            <div className="card-base p-8 text-center">
              <AlertTriangle size={32} className="mx-auto text-red-400" />
              <p className="mt-4 text-text-main">Payment received, but we hit a snag provisioning your eSIM.</p>
              <p className="mt-1 text-sm text-text-muted">
                Order {order.order_number} — our team has been notified and will follow up at {order.customer_email}.
              </p>
            </div>
          )}

          {!error && order?.provisioning_status === 'success' && (
            <>
              <div className="card-base p-8 text-center">
                <CheckCircle2 size={32} className="mx-auto text-success" />
                <p className="mt-4 text-lg font-bold text-text-main">Your eSIM is ready</p>
                <p className="mt-1 text-sm text-text-secondary">
                  {order.package?.name} ({toGB(order.package?.data_mb)}) — order {order.order_number}
                </p>

                {order.qr_code_raw && (
                  <div className="mx-auto mt-6 w-fit rounded-card bg-white p-4">
                    <QRCodeSVG value={order.qr_code_raw} size={200} />
                  </div>
                )}

                {(order.manual_smdp_address || order.activation_code) && (
                  <div className="mt-6 rounded-2xl bg-white/5 p-4 text-left">
                    <p className="text-xs font-semibold uppercase tracking-wide text-text-muted">Can&apos;t scan the QR?</p>
                    {order.manual_smdp_address && (
                      <p className="mt-2 break-all text-xs text-text-main">SM-DP+: {order.manual_smdp_address}</p>
                    )}
                    {order.activation_code && (
                      <p className="mt-1 break-all text-xs text-text-main">Activation code: {order.activation_code}</p>
                    )}
                  </div>
                )}

                <p className="mt-4 flex items-center justify-center gap-1.5 text-xs text-text-muted">
                  <Mail size={13} />
                  Also emailed to {order.customer_email}
                </p>
              </div>

              <p className="mt-6 text-center">
                <Link href="/how-it-works" className="text-sm font-semibold text-purple-bright hover:text-white">
                  How to install your eSIM →
                </Link>
              </p>
              <p className="mt-2 text-center">
                <Link href="/countries" className="text-sm text-text-secondary hover:text-text-main">
                  Browse more destinations
                </Link>
              </p>
            </>
          )}
        </div>
      </section>
    </>
  )
}
