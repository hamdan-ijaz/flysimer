import { prisma } from '../db.js'

const MODE = process.env.TRIPOSIM_MODE || 'sandbox'
const BASE_URL = process.env.TRIPOSIM_BASE_URL
const CLIENT_ID = MODE === 'live' ? process.env.TRIPOSIM_LIVE_CLIENT_ID : process.env.TRIPOSIM_TEST_CLIENT_ID
const CLIENT_SECRET = MODE === 'live' ? process.env.TRIPOSIM_LIVE_CLIENT_SECRET : process.env.TRIPOSIM_TEST_CLIENT_SECRET

const TOKEN_TTL_SECONDS = 850

async function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

// DB-backed (not in-memory) so both the Next.js app's 2 PM2 cluster workers
// and any remaining Laravel process share one cached token instead of each
// hammering TripoSim's OAuth endpoint independently.
async function getAccessToken() {
  const cached = await prisma.oauth_tokens.findUnique({
    where: { provider_mode: { provider: 'triposim', mode: MODE } },
  })
  if (cached && cached.expires_at > new Date()) return cached.access_token

  const token = await requestAccessToken()
  const expiresAt = new Date(Date.now() + TOKEN_TTL_SECONDS * 1000)

  await prisma.oauth_tokens.upsert({
    where: { provider_mode: { provider: 'triposim', mode: MODE } },
    create: { provider: 'triposim', mode: MODE, access_token: token, expires_at: expiresAt },
    update: { access_token: token, expires_at: expiresAt },
  })

  return token
}

async function requestAccessToken() {
  let lastError
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const res = await fetch(`${BASE_URL}/auth/token`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded', Accept: 'application/json' },
        body: new URLSearchParams({
          grant_type: 'client_credentials',
          client_id: CLIENT_ID,
          client_secret: CLIENT_SECRET,
        }),
      })
      if (!res.ok) throw new Error(`TripoSim auth failed (${res.status})`)
      const body = await res.json()
      return body.data.access_token
    } catch (err) {
      lastError = err
      if (attempt < 2) await sleep(1000)
    }
  }
  throw lastError
}

async function client(path, options = {}) {
  const token = await getAccessToken()
  let lastError
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const res = await fetch(`${BASE_URL}${path}`, {
        ...options,
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: 'application/json',
          ...(options.body ? { 'Content-Type': 'application/json' } : {}),
          ...options.headers,
        },
      })
      if (!res.ok) throw new Error(`TripoSim request failed (${res.status}): ${path}`)
      return res.json()
    } catch (err) {
      lastError = err
      if (attempt < 2) await sleep(1000)
    }
  }
  throw lastError
}

export async function listPackages(countryCode) {
  const body = await client(`/packages?country=${encodeURIComponent(countryCode)}`)
  return body.data?.packages || []
}

export async function listPackagesByType(type, page) {
  const body = await client(`/packages?type=${encodeURIComponent(type)}&page=${page}`)
  return body.data?.packages || []
}

export async function createOrder(packageId, quantity = 1) {
  const body = await client('/orders', {
    method: 'POST',
    body: JSON.stringify({ package_id: packageId, quantity }),
  })
  const order = body.data?.order || {}
  const esim = order.esims?.[0] || {}

  return {
    triposim_order_id: order.id ?? null,
    provisioning_status: order.status === 'completed' ? 'success' : 'pending',
    iccid: esim.iccid ?? null,
    qr_code_url: esim.qrcode_url ?? null,
    qr_code_raw: esim.qrcode ?? null,
    activation_code: esim.activation_code ?? null,
    manual_smdp_address: esim.smdp_address ?? null,
    wholesale_price_cents: order.price?.wholesale_cents ?? null,
  }
}

export async function getWalletBalance() {
  const body = await client('/account/balance')
  return (body.data?.balance ?? 0) / 100
}
