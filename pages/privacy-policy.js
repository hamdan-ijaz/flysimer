import LegalPageContent from '../components/LegalPageContent.jsx'
import { PagesApi } from '../lib/api/resources.js'
import { sanitizeProps } from '../lib/sanitizeProps.js'

export default function PrivacyPolicy({ page }) {
  return <LegalPageContent label="Privacy Policy" path="/privacy-policy" page={page} />
}

export async function getStaticProps() {
  const res = await PagesApi.get('privacy').catch(() => null)
  return { props: sanitizeProps({ page: res?.data || null }), revalidate: 300 }
}
