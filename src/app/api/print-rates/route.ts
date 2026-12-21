import { currencies } from '@/app/tools/3d-printing-cost-calculator/currencies'
import { referenceRate } from '@/lib/print-fx'

// Every visitor uses the same public table. No job inputs or selected pair leave the browser.
export async function GET() {
  try {
    const upstream = await fetch('https://api.frankfurter.dev/v2/rates?base=USD', {
      next: { revalidate: 900 }, signal: AbortSignal.timeout(4500),
    })
    if (!upstream.ok) throw new Error('Rates unavailable')
    const rows: unknown = await upstream.json()
    const now = Date.now()
    const rates = Object.keys(currencies).flatMap(quote => {
      const value = referenceRate(rows, 'USD', quote, now)
      return value ? [{ base: 'USD', quote, date: value.date, rate: value.to }] : []
    })
    if (rates.length) return Response.json(rates, {
      headers: { 'Cache-Control': 'public, max-age=0, s-maxage=300', 'X-Robots-Tag': 'noindex' },
    })
  } catch {
    // Manual conversion works independently during network and provider outages.
  }
  return Response.json([], { status: 503, headers: { 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' } })
}
