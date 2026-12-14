const ENV = process.env.PADDLE_ENV || 'sandbox'
const BASE_URL = ENV === 'production' ? 'https://api.paddle.com' : 'https://sandbox-api.paddle.com'
const API_KEY = process.env.PADDLE_API_KEY

async function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

// Non-catalog transaction (inline product + price, no pre-synced Paddle
// catalog entry needed) for a single package purchase. Mirrors
// App\Services\Billing\PaddleService::createTransaction from the Laravel app.
export async function createTransaction(packageName, unitPriceCents, customerEmail, customData = {}, customerId = null) {
  let lastError
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const res = await fetch(`${BASE_URL}/transactions`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${API_KEY}`,
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          items: [
            {
              price: {
                description: packageName,
                unit_price: { amount: String(unitPriceCents), currency_code: 'USD' },
                product: { name: packageName, tax_category: 'standard' },
              },
              quantity: 1,
            },
          ],
          ...(customerId ? { customer_id: customerId } : { customer: { email: customerEmail } }),
          custom_data: customData,
          collection_mode: 'automatic',
        }),
      })
      if (!res.ok) throw new Error(`Paddle transaction create failed (${res.status}): ${await res.text()}`)
      const body = await res.json()
      return body.data
    } catch (err) {
      lastError = err
      if (attempt < 2) await sleep(400)
    }
  }
  throw lastError
}
