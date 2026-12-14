const API_BASE = process.env.NEXT_PUBLIC_API_BASE || 'http://localhost:8000/api/v1'
export const API_ORIGIN = process.env.NEXT_PUBLIC_API_ORIGIN || 'http://localhost:8000'

const TOKEN_KEY = 'flysimer_token'

export function getToken() {
  if (typeof window === 'undefined') return null
  return localStorage.getItem(TOKEN_KEY)
}

export function setToken(token) {
  if (typeof window === 'undefined') return
  if (token) localStorage.setItem(TOKEN_KEY, token)
  else localStorage.removeItem(TOKEN_KEY)
}

// getStaticPaths/getStaticProps run as plain server-side function calls, not
// real HTTP requests, so nothing naturally dedupes them - building ~200
// country pages means ~200 concurrent Node workers each independently
// re-fetching the same /countries list to resolve a slug, which alone blew
// past the backend's per-minute rate limit and silently produced hundreds
// of 404s (a failed getStaticProps for a `notFound: true` path renders as a
// real 404). This in-memory cache is server-only (client-side auth/checkout
// calls must always be live) and short-lived enough that ISR regenerations
// still pick up real changes within a few minutes.
const CACHE_TTL_MS = 60_000
const cache = typeof window === 'undefined' ? new Map() : null

function cacheGet(key) {
  if (!cache) return undefined
  const hit = cache.get(key)
  if (!hit) return undefined
  if (Date.now() - hit.time > CACHE_TTL_MS) {
    cache.delete(key)
    return undefined
  }
  return hit.value
}

function cacheSet(key, value) {
  if (!cache) return
  cache.set(key, { value, time: Date.now() })
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

async function request(path, options = {}) {
  const isGet = !options.method
  const isServer = typeof window === 'undefined'
  const cacheKey = path

  if (isGet && isServer) {
    const cached = cacheGet(cacheKey)
    if (cached !== undefined) return cached
  }

  const token = getToken()
  const isFormData = typeof FormData !== 'undefined' && options.body instanceof FormData
  const headers = {
    Accept: 'application/json',
    // FormData sets its own multipart boundary header - never override it.
    ...(options.body && !isFormData ? { 'Content-Type': 'application/json' } : {}),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  }

  const maxAttempts = isServer ? 5 : 1
  let attempt = 0

  while (true) {
    attempt += 1
    const res = await fetch(`${API_BASE}${path}`, { ...options, headers })

    if (res.status === 429 && attempt < maxAttempts) {
      const retryAfter = Number(res.headers.get('retry-after'))
      const waitMs = Number.isFinite(retryAfter) && retryAfter > 0
        ? retryAfter * 1000
        : 500 * 2 ** attempt // exponential backoff fallback: 1s, 2s, 4s, 8s
      await sleep(waitMs)
      continue
    }

    const isJson = res.headers.get('content-type')?.includes('application/json')
    const body = isJson ? await res.json() : null

    if (!res.ok) {
      const message = isJson ? formatErrors(body) : `Request failed (${res.status})`
      const error = new Error(message)
      error.status = res.status
      error.body = body
      throw error
    }

    if (isGet && isServer) cacheSet(cacheKey, body)
    return body
  }
}

function formatErrors(body) {
  if (body?.errors) {
    return Object.values(body.errors).flat().join(' ')
  }
  return body?.message || body?.error || 'Something went wrong.'
}

export const api = {
  get: (path) => request(path),
  post: (path, data) => request(path, { method: 'POST', body: JSON.stringify(data) }),
  put: (path, data) => request(path, { method: 'PUT', body: JSON.stringify(data) }),
  delete: (path) => request(path, { method: 'DELETE' }),
  // multipart (file uploads) - Laravel reads POST + _method=PUT as a PUT for
  // validation/routing purposes, since browsers can't send a real PUT with FormData.
  postForm: (path, formData, isUpdate = false) => {
    if (isUpdate) formData.append('_method', 'PUT')
    return request(path, { method: 'POST', body: formData })
  },
}

// Country image URLs from the API are relative (e.g. "/countries/JP-0.jpg"),
// served as static files straight off the Laravel backend, not through /api.
export function resolveImage(path) {
  if (!path) return null
  return path.startsWith('http') ? path : `${API_ORIGIN}${path}`
}

export function toDollars(cents) {
  return (cents / 100).toFixed(2)
}

export function toGB(dataMb) {
  if (dataMb >= 1000) {
    const gb = dataMb / 1000
    return Number.isInteger(gb) ? `${gb} GB` : `${gb.toFixed(1)} GB`
  }
  return `${dataMb} MB`
}
