import LegalPageContent from '../components/LegalPageContent.jsx'
import { PagesApi } from '../lib/api/resources.js'
import { sanitizeProps } from '../lib/sanitizeProps.js'

export default function TermsConditions({ page }) {
  return <LegalPageContent label="Terms & Conditions" path="/terms-conditions" page={page} />
}

export async function getStaticProps() {
  const res = await PagesApi.get('terms').catch(() => null)
  return { props: sanitizeProps({ page: res?.data || null }), revalidate: 300 }
}
