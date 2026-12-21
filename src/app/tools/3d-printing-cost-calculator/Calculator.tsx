'use client'

import { useEffect, useState, type ReactNode } from 'react'
import { trackEvent } from '@/lib/analytics-ga4'
import { calculateCost } from '@/lib/print-cost'
import { currencies, moneyFormat } from './currencies'
import { newDraft, readFields, type Draft, type Example, type Key } from './draft'
import CurrencySelect from './CurrencySelect'
import Quote from './Quote'
import s from './calculator.module.css'

type Book = { code: string, drafts: Record<string, Draft> }
const initial: Book = { code: 'USD', drafts: { USD: newDraft('wheel') } }
const wholeNumberFields = ['hours', 'minutes', 'seconds', 'plates', 'pieces']

function focusField(key: string) {
  const input = document.getElementById('cost-' + key)
  const fold = input?.closest('details')
  if (fold) fold.open = true
  input?.focus()
}

export default function Calculator() {
  const [book, setBook] = useState(initial)
  const [undo, setUndo] = useState<Book>()
  const [started, setStarted] = useState(false)
  const [repeat, setRepeat] = useState(false)
  const [quoteRevision, setQuoteRevision] = useState(0)
  const { code, drafts } = book
  const draft = drafts[code]
  const { fields, example, edited, actual } = draft
  const job = readFields(draft)
  const result = calculateCost(job, currencies[code][1])
  const useRepeat = repeat && result.ok && result.design > 0
  const money = moneyFormat(code)
  const errors = result.ok ? {} : result.errors
  const blank = !edited && example === 'empty' && !fields.kgPrice
  const sample = example !== 'empty'

  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (e.target instanceof Element && e.target.closest('[data-print-check]')) trackEvent('print_cost_check_click')
    }
    document.addEventListener('click', onClick)
    return () => document.removeEventListener('click', onClick)
  }, [])

  function edit(patch: Partial<Draft>) {
    if (!started) {
      trackEvent('print_cost_edit')
      setStarted(true)
    }
    setUndo(undefined)
    setBook({ code, drafts: { ...drafts, [code]: { ...draft, ...patch, edited: true } } })
  }

  function switchCode(next: string) {
    setUndo(undefined)
    setRepeat(false)
    setBook({ code: next, drafts: drafts[next] ? drafts : { ...drafts, [next]: newDraft('empty', fields) } })
    trackEvent('print_cost_currency')
  }

  function resetQuote() {
    setRepeat(false)
    setQuoteRevision(n => n + 1)
  }

  function load(preset: Example) {
    const next = preset === 'empty' ? code : 'USD'
    resetQuote()
    setUndo(book)
    setBook({ code: next, drafts: { ...drafts, [next]: newDraft(preset) } })
    trackEvent(preset === 'empty' ? 'print_cost_reset' : 'print_cost_sample')
  }

  function field(key: Key, label: string, unit?: string) {
    const error = !blank && errors[key]
    return (
      <div className={s.field}>
        <label htmlFor={'cost-' + key}>{label}</label>
        <div className={s.box}>
          <input id={'cost-' + key} inputMode={wholeNumberFields.includes(key) ? 'numeric' : 'decimal'}
            type="text" maxLength={26} spellCheck={false} autoComplete="off" placeholder="0"
            aria-invalid={Boolean(error)} aria-describedby={error ? 'error-' + key : undefined}
            value={fields[key]} onChange={e => edit({ fields: { ...fields, [key]: e.target.value } })} />
          {unit && <span aria-hidden="true">{unit}</span>}
        </div>
        {error && <small id={'error-' + key}>{error}</small>}
      </div>
    )
  }

  function section(title: string, keys: Key[], contents: ReactNode) {
    const issue = keys.some(k => errors[k])
    const count = keys.filter(k => job[k] > 0).length
    return (
      <details className={s.section}>
        <summary>
          {title}
          <span className={issue ? s.problem : undefined}>{issue ? 'Check inputs' : count ? count + ' set' : 'Optional'}</span>
        </summary>
        <div className={s.inside}>{contents}</div>
      </details>
    )
  }

  const firstError = Object.keys(errors)[0] as Key | undefined
  return (
    <div className={s.calculator} data-sentry-block="">
      <div className={s.controls}>
        <div className={s.examples}>
          <select aria-label="Load example" value="" onChange={e => load(e.target.value as Example)}>
            <option disabled value="">Load example</option>
            <option value="wheel">Vortex wheel · USD</option>
            <option value="batch">8-piece order · USD</option>
          </select>
          <button type="button" onClick={() => load('empty')}>Clear inputs</button>
          {undo && <button type="button" onClick={() => { resetQuote(); setBook(undo); setUndo(undefined) }}>Undo</button>}
        </div>
        <label className={s.currency}>Cost currency
          <CurrencySelect code={code} label="Cost currency" change={switchCode} />
        </label>
      </div>
      <div className={s.columns}>
        <div id="print-inputs" className={s.left}>
          <div className={s.mobile}>
            {result.ok ? <a href="#print-result">View quote <b>{money(useRepeat ? result.repeatQuote : result.quote)} ↓</b></a> :
              <button type="button" onClick={() => firstError && focusField(firstError)}>{blank ? 'Enter print details' : 'Review inputs'} ↓</button>}
          </div>
          <section className={s.card} aria-labelledby="job-title">
            <div className={s.inputs}>
              <div className={s.headrow}>
                <h2 id="job-title">Print settings</h2>
                <a href="#guide">Slicer guide ↘</a>
              </div>
              <p className={s.notice} role="status">
                {sample ? <><b>{edited ? 'Edited sample' : example === 'wheel' ? 'Vortex wheel example' : '8-piece example'}</b>
                  {' '}· Replace sample prices with your own.</>
                  : <>Enter prices in {code}. Each cost currency has a separate draft. To convert a total, use Prepare customer quote in your original draft.</>}
              </p>
              <div className={s.thirds}>
                {field('grams', 'Filament per plate', 'g')}
                {field('spoolGrams', 'Full spool weight', 'g')}
                {field('kgPrice', 'Spool price', code)}
              </div>
              <p className={s.hint}>Include supports, brim and purge once. Use the net filament weight of a full spool.</p>
              <div className={s.clock}>
                {field('hours', 'Print hours', 'h')}
                {field('minutes', 'Minutes', 'min')}
                {field('seconds', 'Seconds', 's')}
              </div>
              <p className={s.hint}>Use total time for one plate, including preparation.</p>
              <div className={s.pair}>
                {field('plates', 'Identical plates')}
                {field('pieces', 'Good parts per plate')}
              </div>
            </div>
            <div className={s.folds}>
              {section('Power & machine time', ['watts', 'kwhPrice', 'machineRate'], <>
                <div className={s.thirds}>
                  {field('watts', 'Average power', 'W')}
                  {field('kwhPrice', 'Price per kWh', code)}
                  {field('machineRate', 'Machine per hour', code)}
                </div>
                <p>Use measured average power. Include depreciation and maintenance in the hourly rate. Leave electricity out of that rate.</p>
              </>)}
              {section('Labor & setup', ['laborMinutes', 'laborRate', 'setup'], <>
                <div className={s.thirds}>
                  {field('laborMinutes', 'Work per plate', 'min')}
                  {field('laborRate', 'Labor per hour', code)}
                  {field('setup', 'Setup per order', code)}
                </div>
                <p>Only count hands-on minutes. Add a separate setup cost if it has not been counted in labor.</p>
              </>)}
              {section('Failed prints', ['failurePct', 'failureLoss', 'actualLoss'], <>
                <label className={s.check}><input type="checkbox" checked={actual} onChange={e => edit({ actual: e.target.checked })} /> Use actual losses for a completed job</label>
                {actual ? field('actualLoss', 'Recorded losses for the whole order', code) :
                  <div className={s.pair}>
                    {field('failurePct', 'Whole-plate failure rate', '%')}
                    {field('failureLoss', 'Average loss per failure', code)}
                  </div>}
                <p>{actual ? 'This replaces the expected failure allowance.' : 'Use only for independent retries of an entire plate. Leave both fields empty if unknown.'}</p>
              </>)}
              {section('AI design & mesh repair', ['ai', 'repair'], <>
                <div className={s.pair}>
                  {field('ai', 'AI design per order', code)}
                  {field('repair', 'Mesh repair per order', code)}
                </div>
                <p>Include billed drafts allocated to this customer once. The repeat price assumes these costs have been recovered.</p>
              </>)}
              {section('Finishing & delivery', ['finishing', 'packaging', 'delivery'], <>
                <div className={s.thirds}>
                  {field('finishing', 'Finish per part', code)}
                  {field('packaging', 'Packing per order', code)}
                  {field('delivery', 'Delivery per order', code)}
                </div>
              </>)}
            </div>
            <div className={s.pricing}>
              <h2>Selling price</h2>
              <div className={s.thirds}>
                {field('marginPct', 'Target margin', '%')}
                {field('feePct', 'Selling fee', '%')}
                {field('fixedFee', 'Fixed fee per order', code)}
              </div>
              <p className={s.hint}>Margin is your share of the pre-tax sale after production costs and selling fees. Use a dot or comma for decimals and omit thousands separators.</p>
            </div>
          </section>
        </div>
        <section id="print-result" className={s.right} aria-label="Estimate">
          {result.ok ? <Quote key={code + quoteRevision} result={result} input={job} code={code}
            sample={sample && !edited} useRepeat={useRepeat} setRepeat={setRepeat} /> :
            <div className={s.empty} role="status">
              <h2>{blank ? 'Start your estimate' : 'Check your inputs'}</h2>
              <p>{blank ? 'Enter filament weight, spool size and price, total time and part count. Optional costs start at zero.' : 'Correct the highlighted values to update your quote.'}</p>
              {firstError && <button type="button" onClick={() => focusField(firstError)}>
                {blank ? 'Enter ' + code + ' job details' : errors[firstError]} ↗
              </button>}
            </div>}
          <p className={s.privacy}>Calculated on this device. No file upload or account required.</p>
        </section>
      </div>
    </div>
  )
}
