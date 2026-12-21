import assert from 'node:assert/strict'
import test from 'node:test'
import { referenceRate } from '../src/lib/print-fx.ts'
import { calculateCost, convertQuote } from '../src/lib/print-cost.ts'
import { newDraft, readFields } from '../src/app/tools/3d-printing-cost-calculator/draft.ts'

const date = '2026-12-21'
const now = Date.parse(date + 'T13:18:00Z')
const inr = { date, base: 'USD', quote: 'INR', rate: 80 }
const eur = { date, base: 'USD', quote: 'EUR', rate: 0.8 }

test('Dollar samples agree with both guides and the worksheet', () => {
  const wheel = readFields(newDraft('wheel'))
  assert.equal(calculateCost(wheel, 2).cost.toFixed(2), '6.74')
  assert.equal(calculateCost({ ...wheel, marginPct: 0 }, 2).quote, 6.74)
  const order = calculateCost(readFields(newDraft('batch')), 2)
  assert.deepEqual([order.cost, order.quote, order.unitQuote, order.repeatCost, order.repeatQuote],
    [52.5, 75.43, 9.43, 43, 61.86])
})

test('A rate change updates the customer total with the original dollar quote intact', () => {
  const order = calculateCost(readFields(newDraft('batch')), 2)
  for (const [rate, expected] of [[80, 6034.4], [85, 6411.55]]) {
    const pair = referenceRate([{ ...inr, rate }], 'USD', 'INR', now)
    assert.equal(convertQuote(order.quote, pair.to, 2, pair.from), expected)
  }
  assert.equal(order.quote, 75.43)
})

test('Exact inverse and cross quotes round up only once at the target precision', () => {
  const inverse = referenceRate([{ ...inr, rate: 92.24 }], 'INR', 'USD', now)
  assert.equal(convertQuote(922.4, inverse.to, 2, inverse.from), 10)
  const pair = referenceRate([eur, inr], 'EUR', 'INR', now)
  assert.deepEqual(pair, { date, from: 0.8, to: 80 })
  assert.equal(convertQuote(9.43, pair.to, 2, pair.from), 943)
  for (const [digits, value] of [[0, 1], [2, 0.34], [3, 0.334]]) {
    assert.equal(convertQuote(1, 1, digits, 3), value)
  }
  assert.equal(convertQuote(1, 1, 2, 0), null)
})

test('Missing, mixed-day, stale, malformed and future rates fail closed', () => {
  for (const change of [{ date: '2026-12-16' }, { date: '2026-12-22' }, { date: '2026-11-31' },
    { base: 'GBP' }, { rate: '80' }, { rate: Infinity }, { rate: 0 }, { rate: -1 }]) {
    assert.equal(referenceRate([{ ...inr, ...change }], 'USD', 'INR', now), null)
  }
  assert.ok(referenceRate([{ ...inr, date: '2026-12-17' }], 'USD', 'INR', now))
  assert.equal(referenceRate([{ ...eur, date: '2026-12-20' }, inr], 'EUR', 'INR', now), null)
  for (const rows of [[], [null, inr], {}, undefined]) assert.equal(referenceRate(rows, 'EUR', 'INR', now), null)
})
