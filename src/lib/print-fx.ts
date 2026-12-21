/** Frankfurter v2 publishes each currency as units per one USD. */
export type Reference = { date: string, from: number, to: number }

function unit(row: unknown, code: string, now: number) {
  if (!row || typeof row !== 'object') return null
  const { base, quote, date, rate } = row as Record<string, unknown>
  if (base !== 'USD' || quote !== code || typeof rate !== 'number' ||
    !Number.isFinite(rate) || rate <= 0 || typeof date !== 'string' ||
    !/^\d{4}-\d{2}-\d{2}$/.test(date)) return null
  const day = Date.parse(date + 'T00:00:00Z')
  const today = Math.floor(now / 86400000) * 86400000
  // Allow weekends and long holidays, but never a future or silently obsolete price.
  if (!Number.isFinite(day) || new Date(day).toISOString().slice(0, 10) !== date ||
      day > today || today - day > 4 * 86400000) return null
  return { rate, date }
}

export function referenceRate(rows: unknown, source: string, target: string, now = Date.now()): Reference | null {
  if (!Array.isArray(rows) || source === target) return null
  const lookup = (code: string) => unit(rows.find(row => row?.quote === code), code, now)
  const a = lookup(source), b = lookup(target)
  if (source === 'USD') return b && { date: b.date, from: 1, to: b.rate }
  if (target === 'USD') return a && { date: a.date, from: a.rate, to: 1 }
  // Avoid crossing snapshots taken on different market days.
  if (!a || !b || a.date !== b.date) return null
  return { date: a.date, from: a.rate, to: b.rate }
}
