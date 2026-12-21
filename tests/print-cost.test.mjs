// Run with node --experimental-strip-types --test tests/print-cost.test.mjs
import { calculateCost, convertQuote } from '../src/lib/print-cost.ts'

const base = Object.freeze({
  grams: 1000, kgPrice: 1, hours: 1, minutes: 0, seconds: 0,
  plates: 1, pieces: 1, watts: 0, kwhPrice: 0, machineRate: 0,
  laborMinutes: 0, laborRate: 0, failurePct: 0, failureLoss: 0,
  ai: 0, repair: 0, finishing: 0, setup: 0, packaging: 0, delivery: 0,
  fixedFee: 0, feePct: 0, marginPct: 0,
})

function verify(inputs, expected, digits = 2) {
  const result = calculateCost({ ...base, ...inputs }, digits)
  if (!result.ok) throw new Error(JSON.stringify(result.errors))
  for (const [key, value] of Object.entries(expected)) {
    if (result[key] !== value) {
      throw new Error(`${key} expected ${value}, got ${result[key]} for ${JSON.stringify(inputs)} (${digits} digits)`)
    }
  }
  return result
}

function invalid(inputs, key, digits = 2) {
  const result = calculateCost({ ...base, ...inputs }, digits)
  if (result.ok || !result.errors[key]) throw new Error(`Expected error on ${key} for ${JSON.stringify(inputs)}`)
}

// TEELI Vortex plate, with seconds included and no intermediate rounding.
const vortex = verify({
  grams: 28.75, kgPrice: 1000, minutes: 9, seconds: 42, watts: 100,
  kwhPrice: 10, machineRate: 19, laborMinutes: 15, laborRate: 200, marginPct: 25,
}, { quantity: 1, material: 28.75, labor: 50, failures: 0, fees: 0, quote: 135.98, repeatQuote: 135.98 })
if (vortex.cost.toFixed(2) !== '101.98') throw new Error('Vortex total')

// Production, per-piece finishing and one-time design recovery use different multipliers.
const batch = {
  grams: 200, kgPrice: 1000, hours: 5, plates: 2, pieces: 4, watts: 100, kwhPrice: 10,
  machineRate: 19, laborMinutes: 15, laborRate: 200, failurePct: 20, failureLoss: 200,
  ai: 90, repair: 100, finishing: 20, packaging: 50, fixedFee: 10, feePct: 5, marginPct: 25,
}
verify(batch, {
  quantity: 8, material: 400, power: 10, machine: 190, labor: 100, failures: 100,
  design: 190, finishing: 160, packaging: 50, delivery: 0, cost: 1200, perPiece: 150,
  quote: 1728.58, repeatCost: 1010, repeatQuote: 1457.15, unitQuote: 216.08,
  fees: 96.429, profit: 432.151,
})
verify({ ...batch, ai: 0, repair: 0 }, { quote: 1457.15, repeatQuote: 1457.15 })
verify({ ...batch, feePct: 0, fixedFee: 0 }, { quote: 1600, profit: 400 })
verify({ ...batch, delivery: 30 }, { cost: 1230, repeatCost: 1040, delivery: 30 })
verify({ ...batch, setup: 45 }, { setup: 45, cost: 1245, repeatCost: 1055 })
verify({ grams: 75, spoolGrams: 750, kgPrice: 19.9, plates: 2 }, { material: 3.98, quote: 3.98 })
verify({ grams: 25, spoolGrams: 250, kgPrice: 1, actualLoss: 8, plates: 2 }, {
  failures: 8, cost: 8.2, repeatCost: 8.2,
})
verify({ hours: 0, seconds: 1, machineRate: 36 }, { machine: 0.01, quote: 1.01 })
verify({ failurePct: 75, failureLoss: 4 }, { failures: 12, cost: 13 })
verify({ failurePct: 99.99, failureLoss: 1 }, { failures: 9999, cost: 10000 })

// Every currency precision must round up only when the exact amount has a remainder.
for (const [digits, quote] of [2, 1.5, 1.43, 1.429, 1.4286].entries()) {
  verify({ marginPct: 25, feePct: 5 }, { quote, repeatQuote: quote }, digits)
}
verify({ kgPrice: 0.1, ai: 0.2 }, { quote: 0.3 })
verify({ kgPrice: 1.000000001 }, { quote: 1.01 })
verify({ kgPrice: 1e-8 }, { quote: 0.0001 }, 4)
verify({ kgPrice: 1200000, marginPct: 25 }, { quote: 1600000 }, 0)
verify({ grams: 100, kgPrice: 0.004, plates: 25 }, { quote: 0.01 })
verify({ plates: 2, pieces: 3 }, { quantity: 6, cost: 2, quote: 2, unitQuote: 0.34 })
verify({ marginPct: 99.89, feePct: 0.1 }, { quote: 10000 })

// Compare with integer arithmetic in minor units over a range of exact and fractional results.
for (let digits = 0; digits <= 4; digits++) {
  const scale = 10 ** digits
  for (let minor = 1; minor <= 300; minor++) {
    const quote = Math.ceil((minor + 1) * 100 / 72) / scale
    verify({ kgPrice: minor / scale, fixedFee: 1 / scale, feePct: 3, marginPct: 25 }, { quote }, digits)
  }
}
for (const field of Object.keys(base)) {
  for (const value of [NaN, Infinity, -1, undefined, null, '', 1e100]) invalid({ [field]: value }, field)
}
for (const field of ['grams', 'kgPrice', 'plates', 'pieces', 'hours']) invalid({ [field]: 0 }, field)
for (const field of ['plates', 'pieces', 'hours', 'minutes', 'seconds']) invalid({ [field]: 1.5 }, field)
for (const field of ['minutes', 'seconds']) invalid({ [field]: 60 }, field)
for (const digits of [-1, 1.5, 5, NaN]) invalid({}, 'kgPrice', digits)
invalid({ failurePct: 100, failureLoss: 1 }, 'failurePct')
invalid({ failurePct: 5 }, 'failureLoss')
invalid({ failureLoss: 2 }, 'failurePct')
invalid({ spoolGrams: 0 }, 'spoolGrams')
invalid({ spoolGrams: NaN }, 'spoolGrams')
invalid({ actualLoss: -1 }, 'actualLoss')
invalid({ actualLoss: Infinity }, 'actualLoss')
invalid({ ...batch, actualLoss: 1 }, 'actualLoss')
invalid({ marginPct: 99.9, feePct: 0.1 }, 'marginPct')
invalid({ marginPct: 90, feePct: 11 }, 'feePct')
invalid({ kgPrice: 1e12, plates: 10000 }, 'plates')

for (const [quote, rate, digits, expected] of [
  [1728.58, 0.012, 2, 20.75],
  [0.1, 3, 2, 0.3],
  [99.99, 150.01, 0, 15000],
  [100, 0.004001, 3, 0.401],
  [0.001, 0.25, 4, 0.0003],
  [1e12, 1e12, 2, null],
  [10, -1, 2, null],
  [10, 0, 2, null],
  [10, Infinity, 2, null],
  [NaN, 1, 2, null],
  [1, 1, 5, null],
]) {
  const result = convertQuote(quote, rate, digits)
  if (result !== expected) throw new Error(`Conversion of ${quote} × ${rate} expected ${expected}, got ${result}`)
}
