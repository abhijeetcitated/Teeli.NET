import { useEffect, useRef, useState } from 'react'
import { referenceRate, type Reference } from '@/lib/print-fx'
import { trackEvent } from '@/lib/analytics-ga4'
import { calculateCost, convertQuote, type CostInputs } from '@/lib/print-cost'
import CurrencySelect from './CurrencySelect'
import { moneyFormat, currencies } from './currencies'
import { decimal } from './draft'
import s from './calculator.module.css'

type Estimate = Extract<ReturnType<typeof calculateCost>, { ok: true }>
type Props = {
  result: Estimate, input: Required<CostInputs>, code: string, sample: boolean
  useRepeat: boolean, setRepeat: (repeat: boolean) => void
}

export default function Quote({ result, input, code, sample, useRepeat, setRepeat }: Props) {
  const [target, setTarget] = useState(code)
  const [rate, setRate] = useState('')
  const [manual, setManual] = useState(false)
  const [fx, setFx] = useState<Reference | null>(null)
  const [loading, setLoading] = useState(false)
  const request = useRef<AbortController | null>(null)
  useEffect(() => () => request.current?.abort(), [])
  const [date, setDate] = useState('')
  const [validity, setValidity] = useState('7')
  const [scope, setScope] = useState('')
  const [copyStatus, setCopyStatus] = useState('')
  const dialog = useRef<HTMLDialogElement>(null)
  const money = moneyFormat(code)
  const recalculated = useRepeat ? calculateCost({ ...input, ai: 0, repair: 0 }, currencies[code][1]) : result
  const q = recalculated.ok ? recalculated : result
  const quote = money(q.quote)
  const parts = q.quantity === 1 ? '1 part' : q.quantity.toLocaleString('en-US') + ' parts'
  const lines: [string, number, string][] = [
    ['Filament', q.material, '#ec6029'],
    ['Electricity', q.power, '#e3ac40'],
    ['Machine time', q.machine, '#667b99'],
    ['Labor & setup', q.labor + q.setup, '#488478'],
    ['Failed prints', q.failures, '#b85270'],
    ['AI design & repair', q.design, '#8e74b7'],
    ['Finishing', q.finishing, '#629cb2'],
    ['Packaging & delivery', q.packaging + q.delivery, '#978471'],
  ]
  const excluded = lines.filter(([, n]) => !n).map(([name]) => name)
  const incomplete = [
    (input.watts > 0) !== (input.kwhPrice > 0) && 'Enter both power and tariff to include electricity.',
    (input.laborMinutes > 0) !== (input.laborRate > 0) && 'Enter both time and hourly rate to include labor.',
  ].filter(Boolean)
  const rateNumber = decimal(rate)
  const converted = target === code ? q.quote
    : manual ? convertQuote(q.quote, rateNumber, currencies[target][1])
    : fx ? convertQuote(q.quote, fx.to, currencies[target][1], fx.from) : null
  const rateLine = manual ? 'Manual rate · 1 ' + code + ' = ' + rateNumber + ' ' + target
    : fx && 'Frankfurter · ' + fx.date + ' · ' + fx.from + ' ' + code + ' = ' + fx.to + ' ' + target
  const message = loading ? 'Checking the reference rate…'
    : manual ? 'Enter a valid positive exchange rate to prepare the estimate.'
    : fx ? 'This total is too large to convert. Check your inputs.'
    : 'No recent rate available for this pair. Refresh or enter your own rate.'
  const isValid = converted !== null
  const selling = isValid ? moneyFormat(target)(converted) : ''
  const text = [
    sample ? 'Sample FDM estimate' : 'FDM printing estimate',
    date + ' · Valid for ' + validity + (validity === '1' ? ' day' : ' days'),
    scope.trim() || 'Single-material FDM printing',
    (useRepeat ? 'Repeat order' : 'Print order') + ' · ' + parts,
    'Total before tax · ' + selling + ' ' + target,
    target !== code && rateLine,
    'Includes printing' + (q.design ? ', design or repair' : '') + (q.finishing ? ', finishing' : '') +
      (q.packaging ? ', packaging' : '') + (q.delivery ? ' and delivery.' : '. Delivery excluded.'),
    'Tax and any changes to the agreed design are excluded.',
  ].filter(Boolean).join('\n')

  function cancelRequest() {
    request.current?.abort()
    request.current = null
  }

  async function changeRate(next: string, useManual = false) {
    cancelRequest()
    setCopyStatus('')
    setTarget(next)
    setRate('')
    setFx(null)
    setManual(useManual)
    setLoading(false)
    if (next === code || useManual) return
    const controller = new AbortController()
    request.current = controller
    setLoading(true)
    const timer = setTimeout(() => controller.abort(), 7000)
    try {
      const response = await fetch('/api/print-rates', { signal: controller.signal, cache: 'no-store' })
      const data = response.ok ? await response.json() : null
      if (request.current === controller && !controller.signal.aborted) setFx(referenceRate(data, code, next))
    } catch {
      // The manual rate option is always available, including while offline.
    } finally {
      clearTimeout(timer)
      if (request.current === controller) {
        request.current = null
        setLoading(false)
      }
    }
  }

  function showQuote() {
    if (!manual && target !== code) void changeRate(target)
    setDate(new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }))
    setCopyStatus('')
    dialog.current?.showModal()
    trackEvent('print_cost_quote_open')
  }

  async function copyQuote() {
    try {
      await navigator.clipboard.writeText(text)
      setCopyStatus('Copied')
      trackEvent('print_cost_copy')
    } catch {
      setCopyStatus('Select the estimate text above and copy it manually.')
    }
  }

  return (
    <>
      <div className={s.card}>
        <div className={s.total}>
          <div className={s.row}>
            <h2>{sample ? 'Sample quote' : 'Customer quote'}</h2>
            <span>{code} · Pre-tax</span>
          </div>
          <div className={s.amount} aria-live="polite" aria-atomic="true">{quote}</div>
          <div className={s.qty}>{parts}{q.quantity > 1 ? <> · {money(q.unitQuote)} per part (rounded up)</> : " · Single-material FDM"}</div>
          <div className={s.metrics}>
            <div><span>Cost per part</span><b>{money(q.perPiece)}</b></div>
            <div><span>Est. profit</span><b>{money(q.profit)}</b></div>
          </div>
        </div>
        <div className={s.breakdown}>
          {result.design > 0 && <>
            <div className={s.orders} aria-label="Choose quote" role="group">
              <button type="button" aria-pressed={!useRepeat} onClick={() => setRepeat(false)}>First order<b>{money(result.quote)}</b></button>
              <button type="button" aria-pressed={useRepeat} onClick={() => setRepeat(true)}>Repeat order<b>{money(result.repeatQuote)}</b></button>
            </div>
            <p className={s.hint}>Repeat assumes {money(result.design)} in design and repair has already been covered.</p>
          </>}
          <div className={s.row}><h3>Production cost</h3><b>{money(q.cost)}</b></div>
          <div aria-hidden="true" className={s.bar}>
            {lines.map(([label, n, color]) => n > 0 && <span key={label} style={{ flex: n, background: color }} />)}
          </div>
          <dl className={s.lines}>
            {lines.map(([label, n, color]) => n > 0 &&
              <div className={s.row} key={label}>
                <dt><i style={{ background: color }} />{label}</dt><dd>{money(n)}</dd>
              </div>)}
          </dl>
          <div className={s.bottom}>
            <div className={s.row}><span>Selling fees</span><b>{money(q.fees)}</b></div>
            <div className={s.row}><span>Target margin</span><b>{input.marginPct}%</b></div>
          </div>
          {incomplete.map(line => <p className={s.warning} key={String(line)}>{line}</p>)}
          {!!excluded.length && <details className={s.omitted}>
            <summary>Excluded costs ({excluded.length})</summary>
            <p>{excluded.join(' · ')}. Enter any applicable costs before quoting.</p>
          </details>}
          <button className={s.primary} type="button" onClick={showQuote}>Prepare customer quote <span aria-hidden="true">↗</span></button>
          <p className={s.footnote}>Copy, print or convert to another currency.</p>
        </div>
      </div>

      <dialog ref={dialog} className={s.dialog} aria-labelledby="customer-title" data-sentry-block="" onClose={cancelRequest}>
        {date && <div className={s.dialogBody}>
          <div className={s.row}>
            <h2 id="customer-title">Customer estimate</h2>
            <button className={s.close} type="button" aria-label="Close estimate" onClick={() => dialog.current?.close()}>×</button>
          </div>
          <p className={s.hint}>Only the estimate below is shared. Production costs and profit stay private.</p>
          <div className={s.pair}>
            <label>Quote currency
              <CurrencySelect code={target} label="Quote currency" change={v => void changeRate(v)} />
            </label>
            <label>Valid for
              <select value={validity} onChange={e => { setValidity(e.target.value); setCopyStatus('') }}>
                {['1', '3', '7', '14', '30'].map(v => <option key={v} value={v}>{v} {v === '1' ? 'day' : 'days'}</option>)}
              </select>
            </label>
          </div>
          {target !== code && <>
            {manual && <label>Manual rate · 1 {code} equals how many {target}?
              <input inputMode="decimal" autoComplete="off" maxLength={26} value={rate}
                onChange={e => { setRate(e.target.value); setCopyStatus('') }} />
            </label>}
            <div className={s.fx}>
              {!manual && <button type="button" disabled={loading} onClick={() => void changeRate(target)}>Refresh rate</button>}
              <button type="button" onClick={() => void changeRate(target, !manual)}>
                {manual ? 'Use reference rate' : 'Use manual rate'}
              </button>
            </div>
            <p className={s.hint}>{manual ? 'Confirm your rate before sending.' : 'Reference rates can lag. Refresh before sending.'} The total rounds up in {target}. Exchange fees are excluded.</p>
          </>}
          <label>Job description (optional)
            <input value={scope} maxLength={120} placeholder="Single-material FDM printing" autoComplete="off"
              onChange={e => { setScope(e.target.value); setCopyStatus('') }} />
          </label>
          <div className={s.paper} aria-live="polite" aria-busy={loading}>{isValid ? text : message}</div>
          <div className={s.actions}>
            <button className={s.primary} type="button" disabled={!isValid} onClick={copyQuote}>Copy estimate</button>
            <button type="button" disabled={!isValid} onClick={() => { trackEvent('print_cost_print'); window.print() }}>Print / PDF</button>
          </div>
          <p className={s.hint} role="status">{copyStatus}</p>
        </div>}
      </dialog>
    </>
  )
}
