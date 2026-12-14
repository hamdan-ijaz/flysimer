import { useEffect, useState } from 'react'
import { useRouter } from 'next/router'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import AdminLayout from '../../../components/admin/AdminLayout.jsx'
import CountryForm from '../../../components/admin/CountryForm.jsx'
import { AdminApi } from '../../../lib/api/resources.js'

export default function EditCountry() {
  const router = useRouter()
  const { id } = router.query
  const [country, setCountry] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!id) return
    AdminApi.countryGet(id)
      .then((res) => setCountry(res.data))
      .catch((err) => setError(err.message))
  }, [id])

  return (
    <AdminLayout>
      <Link href="/admin/countries" className="inline-flex items-center gap-1.5 text-sm text-text-secondary hover:text-text-main">
        <ArrowLeft size={14} /> Back to Countries
      </Link>
      <h1 className="mt-3 text-2xl font-bold text-text-main">Edit Country</h1>
      {error && <p className="mt-4 text-sm text-red-400">{error}</p>}
      {country && <CountryForm country={country} />}
    </AdminLayout>
  )
}
