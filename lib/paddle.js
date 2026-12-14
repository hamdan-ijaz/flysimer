const CLIENT_TOKEN = process.env.NEXT_PUBLIC_PADDLE_CLIENT_TOKEN
const ENV = process.env.NEXT_PUBLIC_PADDLE_ENV || 'sandbox'

// Paddle's overlay popup can't be restyled (it's a cross-origin iframe from
// paddle.com) - inline mode embeds that same iframe directly into our page
// instead, so it sits full-width in the checkout layout rather than a modal.
export const PADDLE_FRAME_CLASS = 'paddle-checkout-frame'

let scriptPromise = null

function loadScript() {
  if (!scriptPromise) {
    scriptPromise = new Promise((resolve, reject) => {
      if (window.Paddle) return resolve()
      const script = document.createElement('script')
      script.src = 'https://cdn.paddle.com/paddle/v2/paddle.js'
      script.async = true
      script.onload = () => resolve()
      script.onerror = () => reject(new Error('Failed to load Paddle checkout'))
      document.head.appendChild(script)
    })
  }
  return scriptPromise
}

// Re-initializes on every call (safe/idempotent for Paddle.js v2) rather than
// caching the eventCallback - a cached callback would keep pointing at
// whichever checkout page mounted first, so a second checkout in the same
// session would silently never fire its completion redirect.
export async function initPaddle(onEvent) {
  await loadScript()
  if (ENV === 'sandbox') window.Paddle.Environment.set('sandbox')
  window.Paddle.Initialize({
    token: CLIENT_TOKEN,
    eventCallback: (event) => onEvent?.(event),
  })
}

export function openInlineCheckout(transactionId, email) {
  window.Paddle.Checkout.open({
    transactionId,
    // Pre-fills Paddle's own email field so a first-time buyer (already
    // logged into our app) doesn't have to retype it - Paddle still asks for
    // billing country itself (it's the merchant of record and needs it for
    // VAT), and only skips this screen entirely once the user has a saved
    // paddle_customer_id from a prior completed order (see PaddleService).
    ...(email ? { customer: { email } } : {}),
    settings: {
      displayMode: 'inline',
      theme: 'dark',
      frameTarget: PADDLE_FRAME_CLASS,
      frameInitialHeight: 500,
      frameStyle: 'width: 100%; min-width: 100%; background-color: transparent; border: none;',
    },
  })
}
