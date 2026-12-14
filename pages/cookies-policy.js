import LegalPageContent from '../components/LegalPageContent.jsx'
import { PagesApi } from '../lib/api/resources.js'
import { sanitizeProps } from '../lib/sanitizeProps.js'

export default function CookiesPolicy({ page }) {
  return <LegalPageContent label="Cookies Policy" path="/cookies-policy" page={page} />
}

export async function getStaticProps() {
  const res = await PagesApi.get('cookies').catch(() => null)
  return { props: sanitizeProps({ page: res?.data || null }), revalidate: 300 }
}
