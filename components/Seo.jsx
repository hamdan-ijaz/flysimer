import Head from 'next/head'

const SITE_NAME = 'flysimer'
const DEFAULT_DESCRIPTION =
  'Flysimer - Global eSIM data plans for 200+ countries. Instant activation, no roaming fees, no physical SIM.'
const SITE_URL = 'https://flysimer.com'
const DEFAULT_IMAGE = `${SITE_URL}/og-image.png`

export default function Seo({ title, description, path, image }) {
  const fullTitle = title ? `${title} | ${SITE_NAME}` : `${SITE_NAME} — Global eSIM Data Plans`
  const metaDescription = description || DEFAULT_DESCRIPTION
  const canonical = path ? `${SITE_URL}${path}` : undefined
  const ogImage = image || DEFAULT_IMAGE

  return (
    <Head>
      <title>{fullTitle}</title>
      <meta name="description" content={metaDescription} />
      {canonical && <link rel="canonical" href={canonical} />}

      <meta property="og:site_name" content={SITE_NAME} />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={metaDescription} />
      <meta property="og:type" content="website" />
      {canonical && <meta property="og:url" content={canonical} />}
      <meta property="og:image" content={ogImage} />
      {!image && <meta property="og:image:width" content="1200" />}
      {!image && <meta property="og:image:height" content="630" />}

      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={metaDescription} />
      <meta name="twitter:image" content={ogImage} />
    </Head>
  )
}
