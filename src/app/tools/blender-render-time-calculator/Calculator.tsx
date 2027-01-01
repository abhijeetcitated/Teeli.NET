'use client';

import { useState, useRef } from 'react';
import { trackEvent } from '@/lib/analytics-ga4';
import { blank, duration, estimate, example, samples, timing, type Machine } from './estimate';
import s from './render.module.css';

const labels = [
  ['measured', 'Test frames', true, true],
  ['elapsed', 'Test time in seconds', true, false],
  ['workers', 'Parallel workers', true, true],
  ['overhead', 'Extra minutes', false, false],
  ['rate', 'Hourly rate per worker', false, false],
  ['fee', 'Fixed cost', false, false],
] as const;

function Comparison({ cloud, machine, update, plan, currency }: {
  cloud?: boolean;
  machine: Machine;
  update: (m: Machine) => void;
  plan: ReturnType<typeof timing>;
  currency: string;
}) {
  const label = cloud ? 'Render farm' : 'Local machine';
  const result = estimate(plan, machine);
  return (
    <fieldset className={s.machine}>
      <legend>{label}</legend>
      <div className={s.result} role="status">
        {!result ? <p>{cloud && machine.elapsed === '' ? 'Enter a timed farm test for a comparison.' : 'Check the job and test values below.'}</p> :
          <>
            <div className={s.row}>
              <strong>{duration(result.elapsed)}</strong>
              <span>{result.cost === null ? 'Add a rate for cost' :
                new Intl.NumberFormat('en-US', { style: 'currency', currency, maximumFractionDigits: 4 }).format(result.cost)}</span>
            </div>
            <p>{result.perFrame.toFixed(3)} s/frame · {result.workerHours.toFixed(3)} worker-hours</p>
            {plan?.limit != null && <p className={result.elapsed > plan.limit ? s.late : s.ok}>
              {result.needed === 0 ? 'One frame plus the extra time exceeds your deadline.' :
                result.elapsed <= plan.limit ? 'Fits the deadline with ' + result.parallel + ' active ' +
                  (result.parallel === 1 ? 'worker.' : 'workers.') :
                  'Over time. Allow at least ' + result.needed + ' parallel workers at this speed.'}
            </p>}
          </>}
      </div>
      <label>Hardware or test label
        <input type="text" maxLength={80} value={machine.label} placeholder={cloud ? 'Farm test configuration' : 'My workstation'}
          onChange={e => update({ ...machine, label: e.target.value })} />
      </label>
      <div className={s.pair}>
        {labels.map(([key, text, positive, integer]) =>
          <label key={key}>{text}
            <input type="number" min={positive && integer ? 1 : 0} step={integer ? 1 : 'any'}
              placeholder={key === 'rate' ? currency + ' · optional' : key === 'elapsed' ? 'Required' : undefined}
              inputMode={integer ? 'numeric' : 'decimal'} value={machine[key]}
              aria-invalid={key === 'rate' && machine[key] === '' ? false : !machine[key] ||
                (positive ? Number(machine[key]) <= 0 : Number(machine[key]) < 0) ||
                (integer && !Number.isSafeInteger(Number(machine[key])))}
              onChange={e => update({ ...machine, [key]: e.target.value })} />
          </label>)}
      </div>
    </fieldset>
  );
}

export default function Calculator() {
  const [frames, setFrames] = useState('240');
  const [fps, setFps] = useState('24');
  const [retry, setRetry] = useState('0');
  const [deadline, setDeadline] = useState('');
  const [currency, setCurrency] = useState('USD');
  const [local, setLocal] = useState<Machine>({ ...blank, ...example(samples[0]) });
  const [farm, setFarm] = useState(blank);
  const [copied, setCopied] = useState('');
  const area = useRef<HTMLTextAreaElement>(null);
  const plan = timing(frames, fps, retry, deadline);
  const farmTest = estimate(plan, farm);
  const request = plan ? [
    'Could you quote a Blender animation of ' + plan.original + ' frames at ' + fps + ' fps?',
    'Please allow for ' + plan.extra + ' extra frame renders.' + (deadline ? ' I need the finished files within ' + deadline + ' minutes.' : ''),
    'Blender version, engine, samples and resolution — [add my settings]',
    farmTest ? 'My farm test took ' + farm.elapsed + ' seconds for ' + farm.measured + ' frames on one worker. I planned for ' + farm.workers + ' workers.' : 'Can I time a short batch on the quoted hardware?',
    'Please confirm the full cost in ' + currency + ', including startup, minimum billing, storage, transfer and retries. How much time should I allow for the queue and delivery?',
  ].join('\n') : '';

  async function copyQuote() {
    try {
      await navigator.clipboard.writeText(request);
      setCopied('Copied. Add your settings before you send it.');
      trackEvent('quote_request', { action: 'draft_copied', tool: 'render_time' });
    } catch {
      area.current?.select();
      setCopied('Use Copy on the selected text.');
    }
  }

  return (
    <section className={s.tool} aria-label="Render estimates" onChange={() => setCopied('')}>
      <div className={s.job}>
        <label>Output frames<input type="number" min={1} step={1} value={frames} inputMode="numeric" onChange={e => setFrames(e.target.value)} /></label>
        <label>FPS<input type="number" min={0} step="any" value={fps} inputMode="decimal" onChange={e => setFps(e.target.value)} /></label>
        <label>Retry allowance (%)<input type="number" min={0} step="any" value={retry} inputMode="decimal" onChange={e => setRetry(e.target.value)} /></label>
        <label>Deadline in minutes<input type="number" min={0} step="any" value={deadline} placeholder="Optional" inputMode="decimal" onChange={e => setDeadline(e.target.value)} /></label>
        <label>Currency<select value={currency} onChange={e => setCurrency(e.target.value)}>
          {['USD', 'INR', 'EUR', 'GBP', 'CAD', 'AUD', 'BRL', 'JPY'].map(c => <option key={c}>{c}</option>)}
        </select></label>
      </div>
      <p role="status" className={plan ? s.ok : s.late}>
        {plan ? plan.duration.toFixed(2) + ' s of video · ' + plan.original + ' final frames + ' + plan.extra + ' retries = ' + plan.total + ' renders'
          : 'Use a positive whole frame count, positive fps, and a retry allowance of zero or more. Leave an unknown deadline blank.'}
      </p>
      <div className={s.presets}>
        <span>Load a local test</span>
        {samples.map(v =>
          <button key={v.id} type="button" aria-pressed={local.label === example(v).label &&
            local.measured === String(v.count) && local.elapsed === String(v.elapsed)}
            onClick={() => setLocal({ ...local, ...example(v) })}>
            {v.name} · {(v.elapsed / v.count).toFixed(2)} s/f
          </button>)}
      </div>
      <p className={s.small}>Use a timed batch from one worker. Extra minutes cover setup, waiting and delivery.
        Enter both rates in the selected currency. Switching currency changes the units only.</p>
      <div className={s.pair}>
        <Comparison machine={local} update={setLocal} plan={plan} currency={currency} />
        <Comparison cloud machine={farm} update={setFarm} plan={plan} currency={currency} />
      </div>
      <p className={s.small}>For a total, enter an hourly rate. Enter 0 if you only pay a fixed fee.
        Allow for billable startup or storage in the fixed cost. The hardware label is for your own notes.</p>
      <details>
        <summary>Prepare a farm quote request</summary>
        <p>Copy this draft and fill in your render settings. Nothing is sent from this page.</p>
        <textarea ref={area} aria-label="Quote draft" rows={7} value={request} readOnly />
        <button disabled={!request} type="button" onClick={copyQuote}>Copy request</button>
        <span role="status">{copied}</span>
      </details>
    </section>
  );
}
