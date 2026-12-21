import { currencies } from './currencies'

const common = ['INR', 'USD', 'EUR', 'GBP', 'CAD', 'AUD', 'JPY', 'AED', 'BRL', 'CNY']
const other = Object.keys(currencies).filter(code => !common.includes(code))
function options(codes: string[]) {
  return codes.map(code => <option key={code} value={code}>{code} · {currencies[code][0]}</option>)
}

const commonOptions = options(common)
const otherOptions = options(other)

export default function CurrencySelect({ label, code, change }: {
  label: string, code: string, change: (code: string) => void
}) {
  return (
    <select aria-label={label} value={code} onChange={e => change(e.target.value)}>
      <optgroup label="Common currencies">{commonOptions}</optgroup>
      <optgroup label="More currencies">{otherOptions}</optgroup>
    </select>
  )
}
