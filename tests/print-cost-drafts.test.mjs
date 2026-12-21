// Run alongside tests/print-cost.test.mjs using node --experimental-strip-types --test.
import assert from 'node:assert/strict'
import test from 'node:test'
import { calculateCost, convertQuote } from '../src/lib/print-cost.ts'
import { currencies, moneyFormat } from '../src/app/tools/3d-printing-cost-calculator/currencies.ts'
import { newDraft, readFields, decimal } from '../src/app/tools/3d-printing-cost-calculator/draft.ts'

test('Both public examples use the published quantities, units and quote', () => {
  for (const [name, parts, price] of [['wheel', 1, 135.98], ['batch', 8, 1728.58]]) {
    const result = calculateCost(readFields(newDraft(name)), 2)
    assert.ok(result.ok)
    assert.equal(result.quantity, parts)
    assert.equal(result.quote, price)
  }
})

test('Changing currency carries physical quantities but requires entering prices again', () => {
  const original = newDraft('batch')
  const fresh = newDraft('empty', original.fields)
  assert.equal(fresh.fields.grams, '200')
  for (const key of ['kgPrice', 'machineRate', 'laborRate', 'kwhPrice', 'fixedFee', 'ai',
    'repair', 'packaging', 'finishing', 'failureLoss', 'failurePct']) assert.equal(fresh.fields[key], '')
  assert.equal(calculateCost(readFields(fresh), 2).ok, false)
  fresh.fields.kgPrice = '21,50'
  assert.equal(readFields(fresh).kgPrice, 21.5)
  assert.equal(original.fields.kgPrice, '1000')
})

test('The selected loss model ignores hidden values', () => {
  const job = newDraft('batch')
  job.fields.actualLoss = '27'
  assert.equal(calculateCost(readFields(job), 2).failures, 100)
  job.actual = true
  assert.equal(calculateCost(readFields(job), 2).failures, 27)
})

test('The price parser accepts a single decimal separator and rejects ambiguous inputs', () => {
  for (const raw of ['1.1.1', '2,000.99', '1e3', '-1', 'Infinity', '1 234', '10000000000000001']) {
    assert.ok(Number.isNaN(decimal(raw)))
  }
  assert.equal(decimal(' .03 '), 0.03)
  assert.equal(decimal('0,125'), 0.125)
})

test('Every supported code has a stable currency format and rounds the customer total up', () => {
  assert.equal(Object.keys(currencies).length, 155)
  assert.equal(currencies.INR[1], 2)
  assert.equal(currencies.JPY[1], 0)
  assert.equal(currencies.KWD[1], 3)
  for (const [code, [name, digits]] of Object.entries(currencies)) {
    assert.match(code, /^[A-Z]{3}$/)
    assert.ok(name.trim())
    const price = convertQuote(1, 1.2345, digits)
    assert.equal(price, Math.ceil(1.2345 * 10 ** digits) / 10 ** digits)
    assert.ok(moneyFormat(code)(price).includes(price.toFixed(digits)))
  }
})
