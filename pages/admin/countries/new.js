import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import AdminLayout from '../../../components/admin/AdminLayout.jsx'
import CountryForm from '../../../components/admin/CountryForm.jsx'

export default function NewCountry() {
  return (
    <AdminLayout>
      <Link href="/admin/countries" className="inline-flex items-center gap-1.5 text-sm text-text-secondary hover:text-text-main">
        <ArrowLeft size={14} /> Back to Countries
      </Link>
      <h1 className="mt-3 text-2xl font-bold text-text-main">New Country</h1>
      <CountryForm />
    </AdminLayout>
  )
}
