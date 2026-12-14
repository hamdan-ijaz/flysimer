import { useEffect, useState } from 'react'
import { useRouter } from 'next/router'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import AdminLayout from '../../../components/admin/AdminLayout.jsx'
import { AdminApi } from '../../../lib/api/resources.js'
import { toDollars } from '../../../lib/api/client.js'

function Field({ label, value }) {
  return (
    <div>
      <p className="text-xs text-text-muted">{label}</p>
      <p className="mt-0.5 break-all text-sm text-text-main">{value ?? '—'}</p>
    </div>
  )
}

export default function AdminOrderDetail() {
  const router = useRouter()
  const { id } = router.query
  const [order, setOrder] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!id) return
    AdminApi.orderGet(id)
      .then((res) => setOrder(res.data))
      .catch((err) => setError(err.message))
  }, [id])

  return (
    <AdminLayout>
      <Link href="/admin/orders" className="inline-flex items-center gap-1.5 text-sm text-text-secondary hover:text-text-main">
        <ArrowLeft size={14} /> Back to Orders
      </Link>

      {error && <p className="mt-4 text-sm text-red-400">{error}</p>}

      {order && (
        <div className="card-base mt-4 p-6">
          <h1 className="text-xl font-bold text-text-main">{order.order_number}</h1>

          <div className="mt-6 grid grid-cols-2 gap-5 sm:grid-cols-3">
            <Field label="Customer Name" value={order.customer_name} />
            <Field label="Customer Email" value={order.customer_email} />
            <Field label="Customer WhatsApp" value={order.customer_whatsapp} />
            <Field label="Country" value={order.customer_country} />
            <Field label="Package" value={order.package?.name ?? order.package_id} />
            <Field label="Retail Price" value={`$${toDollars(order.retail_price_cents)}`} />
            <Field label="Wholesale Price" value={`$${toDollars(order.wholesale_price_cents)}`} />
            <Field label="Payment Status" value={order.payment_status} />
            <Field label="Provisioning Status" value={order.provisioning_status} />
            <Field label="Delivery Status" value={order.delivery_status} />
            <Field label="Paddle Transaction" value={order.paddle_transaction_id} />
            <Field label="TripoSim Order ID" value={order.triposim_order_id} />
            <Field label="ICCID" value={order.iccid} />
            <Field label="Activation Code" value={order.activation_code} />
            <Field label="Paid At" value={order.paid_at && new Date(order.paid_at).toLocaleString()} />
            <Field label="Provisioned At" value={order.provisioned_at && new Date(order.provisioned_at).toLocaleString()} />
            <Field label="Delivered At" value={order.delivered_at && new Date(order.delivered_at).toLocaleString()} />
          </div>

          {order.qr_code_url && (
            <div className="mt-6">
              <p className="mb-2 text-xs text-text-muted">QR Code</p>
              <img src={order.qr_code_url} alt="QR code" className="h-40 w-40 rounded-lg bg-white p-2" />
            </div>
          )}
        </div>
      )}
    </AdminLayout>
  )
}
