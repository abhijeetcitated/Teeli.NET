const fields = [
  'grams', 'kgPrice', 'hours', 'minutes', 'seconds', 'plates', 'pieces',
  'watts', 'kwhPrice', 'machineRate', 'laborMinutes', 'laborRate',
  'failurePct', 'failureLoss', 'ai', 'repair', 'finishing', 'setup', 'packaging',
  'delivery', 'fixedFee', 'feePct', 'marginPct',
] as const

export type CostInputs = Record<(typeof fields)[number], number> & {
  /** kgPrice is the entire spool price. Net spool weight defaults to one kg. */
  spoolGrams?: number
  /** Recorded loss for this order, mutually exclusive with expected retries. */
  actualLoss?: number
}
type Errors = Partial<Record<keyof CostInputs, string>>

// Decimal inputs and recurring fractions (e.g. seconds / 3600) stay exact
// through pricing. Rounding every line first would change the minimum quote.
type Fraction = readonly [bigint, bigint]
type Value = Fraction | number
const one = BigInt(1)
const zero = BigInt(0)

function fraction(x: Value): Fraction {
  if (typeof x !== 'number') return x
  if (Number.isInteger(x)) return [BigInt(x), one]
  const [mantissa, exponent = '0'] = x.toString().split('e')
  const places = (mantissa.split('.')[1]?.length ?? 0) - Number(exponent)
  return [BigInt(mantissa.replace('.', '')), BigInt(10) ** BigInt(places)]
}

function product(...values: Value[]): Fraction {
  let n = one, d = one
  for (const value of values) {
    const [a, b] = fraction(value)
    n *= a
    d *= b
  }
  return [n, d]
}

function sum(...values: Value[]): Fraction {
  let n = zero, d = one
  for (const value of values) {
    const [a, b] = fraction(value)
    // Use the least common denominator to bound the size of intermediate sums.
    let gcd = d, r = b
    while (r) [gcd, r] = [r, gcd % r]
    n = n * (b / gcd) + a * (d / gcd)
    d *= b / gcd
  }
  return [n, d]
}

function divide(n: Value, d: Value): Fraction {
  const [a, b] = fraction(d)
  return product(n, [b, a])
}

function amount([n, d]: Fraction) {
  return Number(n) / Number(d)
}

function roundUp([n, d]: Fraction, scale: bigint): Fraction {
  return [(n * scale + d - one) / d, scale]
}

// The UI consumes ordinary numbers. Leave room for decimal formatting.
const maxMinorUnits = BigInt(4_000_000_000_000_000)

function validDigits(digits: number) {
  return Number.isInteger(digits) && digits >= 0 && digits <= 4
}

/** Use the exact target / source ratio, avoiding rounding an inverse rate before pricing. */
export function convertQuote(quote: number, rate: number, digits: number, sourceUnits = 1): number | null {
  if (!validDigits(digits) || !Number.isFinite(quote) || quote <= 0 ||
      !Number.isFinite(rate) || rate <= 0 || !Number.isFinite(sourceUnits) || sourceUnits <= 0) return null
  const converted = roundUp(divide(product(quote, rate), sourceUnits), BigInt(10 ** digits))
  return converted[0] > maxMinorUnits ? null : amount(converted)
}

/** All money is in one currency. Optional costs are zero when excluded. */
export function calculateCost(input: CostInputs, digits: number) {
  const { spoolGrams = 1000, actualLoss = 0 } = input
  const x = { ...input, spoolGrams, actualLoss }
  const errors: Errors = {}
  for (const field of [...fields, 'spoolGrams', 'actualLoss'] as const) {
    const v = x[field]
    if (!Number.isFinite(v) || v < 0) errors[field] = 'Enter a non-negative number.'
    else if (v > 1e12 || (v > 0 && v < 1e-9)) errors[field] = 'Check the amount and units.'
  }
  for (const key of ['grams', 'kgPrice', 'spoolGrams'] as const) {
    if (!errors[key] && !x[key]) errors[key] = 'Enter a value above zero.'
  }
  for (const key of ['plates', 'pieces'] as const) {
    if (!Number.isInteger(x[key]) || x[key] < 1 || x[key] > 10000)
      errors[key] = 'Enter a whole number from 1 to 10,000.'
  }
  if (!Number.isInteger(x.hours) || x.hours < 0 || x.hours > 5000)
    errors.hours = 'Enter whole hours from 0 to 5,000.'
  for (const key of ['minutes', 'seconds'] as const) {
    if (!Number.isInteger(x[key]) || x[key] < 0 || x[key] >= 60)
      errors[key] = 'Enter a whole number from 0 to 59.'
  }
  if (x.hours === 0 && x.minutes === 0 && x.seconds === 0)
    errors.hours = 'Enter the total print time for one plate.'
  if (x.failurePct >= 100) errors.failurePct = 'Failure rate must be below 100 percent.'
  if (x.failurePct > 0 && x.failureLoss === 0)
    errors.failureLoss = 'Enter the average loss per failed plate.'
  if (x.failureLoss > 0 && x.failurePct === 0)
    errors.failurePct = 'Enter the failure rate or clear the loss.'
  if (actualLoss > 0 && (x.failurePct > 0 || x.failureLoss > 0))
    errors.actualLoss = 'Use either recorded losses or an expected failure allowance.'
  if (!validDigits(digits))
    errors.kgPrice = 'Choose a currency with 0 to 4 decimal places.'
  if (Object.keys(errors).length) return { ok: false, errors } as const

  const retained = sum(100, -x.marginPct, -x.feePct)
  if (retained[0] <= zero) {
    errors.marginPct = errors.feePct = 'Margin and selling fee must total less than 100 percent.'
    return { ok: false, errors } as const
  }

  const quantity = x.plates * x.pieces
  const hours = divide(x.plates * (3600 * x.hours + 60 * x.minutes + x.seconds), 3600)
  const material = divide(product(x.plates, x.grams, x.kgPrice), spoolGrams)
  const power = divide(product(hours, x.watts, x.kwhPrice), 1000)
  const machine = product(hours, x.machineRate)
  const labor = divide(product(x.plates, x.laborMinutes, x.laborRate), 60)
  // Each successful plate needs p / (1 - p) retries on average.
  const failures = actualLoss > 0
    ? fraction(actualLoss)
    : divide(product(x.plates, x.failurePct, x.failureLoss), sum(100, -x.failurePct))
  const finishing = product(quantity, x.finishing)
  const repeat = sum(material, power, machine, labor, failures, finishing, x.setup, x.packaging, x.delivery)
  const design = sum(x.ai, x.repair)
  const cost = sum(repeat, design)
  const scale = BigInt(10 ** digits)
  const price = (base: Fraction) =>
    roundUp(divide(product(sum(base, x.fixedFee), 100), retained), scale)
  const quote = price(cost)
  if (quote[0] > maxMinorUnits) {
    errors.plates = 'Order total is too large. Check the rates, quantities and margin.'
    return { ok: false, errors } as const
  }
  const fees = sum(x.fixedFee, divide(product(quote, x.feePct), 100))
  const profit = sum(quote, product(-1, cost), product(-1, fees))
  return {
    ok: true,
    quantity,
    material: amount(material), power: amount(power), machine: amount(machine),
    labor: amount(labor), failures: amount(failures), design: amount(design),
    finishing: amount(finishing), setup: x.setup, packaging: x.packaging, delivery: x.delivery,
    cost: amount(cost), perPiece: amount(divide(cost, quantity)),
    quote: amount(quote), repeatQuote: amount(price(repeat)), repeatCost: amount(repeat),
    fees: amount(fees), profit: amount(profit),
    unitQuote: amount(roundUp(divide(quote, quantity), scale)),
  } as const
}
