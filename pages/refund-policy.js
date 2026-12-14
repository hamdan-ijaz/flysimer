import LegalPageContent from '../components/LegalPageContent.jsx'
import { PagesApi } from '../lib/api/resources.js'
import { sanitizeProps } from '../lib/sanitizeProps.js'

export default function RefundPolicy({ page }) {
  return <LegalPageContent label="Refund Policy" path="/refund-policy" page={page} />
}

export async function getStaticProps() {
  const res = await PagesApi.get('refund').catch(() => null)
  return { props: sanitizeProps({ page: res?.data || null }), revalidate: 300 }
}
