import type { CostInputs } from '@/lib/print-cost'

export type Key = keyof CostInputs
export type Fields = Record<Key, string>
export type Example = 'wheel' | 'batch' | 'empty'

const empty: Fields = {
  grams: '', kgPrice: '', spoolGrams: '1000', plates: '1', pieces: '1',
  hours: '', minutes: '', seconds: '', watts: '', kwhPrice: '', machineRate: '',
  laborRate: '', laborMinutes: '', setup: '', failurePct: '', failureLoss: '', actualLoss: '',
  ai: '', repair: '', finishing: '', packaging: '', delivery: '', marginPct: '', feePct: '', fixedFee: '',
}

const wheel: Fields = {
  ...empty, grams: '28.75', kgPrice: '1000', hours: '1', minutes: '9', seconds: '42',
  watts: '100', kwhPrice: '10', machineRate: '19', laborMinutes: '15', laborRate: '200', marginPct: '25',
}

const batch: Fields = {
  ...wheel, grams: '200', hours: '5', minutes: '0', seconds: '0', pieces: '4', plates: '2',
  failurePct: '20', failureLoss: '200', ai: '90', repair: '100', finishing: '20',
  packaging: '50', fixedFee: '10', feePct: '5',
}

// A currency change can carry the physical job over, never the money.
export function newDraft(example: Example, from?: Fields) {
  const fields = { ...{ wheel, batch, empty }[example] }
  if (from) {
    for (const key of ['grams', 'spoolGrams', 'hours', 'minutes', 'seconds', 'pieces', 'plates',
      'watts', 'laborMinutes', 'marginPct', 'feePct'] as const) fields[key] = from[key]
  }
  return { fields, example, edited: false, actual: false }
}
export type Draft = ReturnType<typeof newDraft>

export function decimal(value: string) {
  const raw = value.trim()
  if (!raw) return 0
  // No thousands separators. Permit local decimal commas and an unfinished decimal point.
  if (!/^(?:\d+(?:[.,]\d{0,9})?|[.,]\d{1,9})$/.test(raw) || raw.replace(/^[0]+/, '').replace(/[.,]/, '').length > 15)
    return NaN
  return Number(raw.replace(',', '.'))
}

export function readFields({ fields, actual }: Draft): Required<CostInputs> {
  const input = {} as Required<CostInputs>
  for (const key of Object.keys(fields) as Key[]) input[key] = decimal(fields[key])
  if (actual) input.failurePct = input.failureLoss = 0
  else input.actualLoss = 0
  return input
}
