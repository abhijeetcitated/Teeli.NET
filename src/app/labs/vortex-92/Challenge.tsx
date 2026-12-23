'use client';

import { useRef, useState, useEffect, type ReactNode } from 'react';
import ResponsiveImage from '@/components/blog-ui/ResponsiveImage';
import { trackEvent } from '@/lib/analytics-ga4';
import styles from './lab.module.css';

const choices = [
  { id: 'a', name: 'The round hole near the rim', reply: 'A screw needs that hole. Its circular wall joins the two sides of the wheel. Try again.' },
  { id: 'b', name: 'The curved slot', reply: 'Keep the slot open. Its curved wall continues through the wheel. Try again.' },
  { id: 'c', name: 'The triangle on the spoke', reply: 'Correct. The triangle ends abruptly at the top surface. Compare both files below.' },
] as const;

export function Challenge({ children }: { children: ReactNode }) {
  const [choice, setChoice] = useState<typeof choices[number]>();
  const [patched, setPatched] = useState(false);
  const result = useRef<HTMLDetailsElement>(null);
  const wheel = useRef<HTMLDivElement>(null);
  const reply = useRef<HTMLParagraphElement>(null);
  const [round, setRound] = useState(0);

  function pick(item: typeof choices[number], trusted: boolean) {
    setChoice(item);
    if (trusted) trackEvent('vortex_answer', { choice: item.id, correct: item.id === 'c' });
    if (!result.current) return;
    result.current.open = item.id === 'c';
    if (item.id === 'c') {
      setPatched(false);
      result.current.querySelector('summary')?.focus({ preventScroll: true });
      result.current.scrollIntoView({ block: 'start' });
    } else {
      requestAnimationFrame(() => reply.current?.scrollIntoView({ block: 'nearest' }));
    }
  }

  function reset() {
    setChoice(undefined);
    setPatched(false);
    setRound(n => n + 1);
    if (result.current) result.current.open = false;
    wheel.current?.querySelector('button')?.focus({ preventScroll: true });
    wheel.current?.scrollIntoView({ block: 'start' });
  }

  return (
    <>
      <div className={styles.hero} ref={wheel}>
        <figure className={styles.diagram}>
          <div className={styles.row}><span>Wheel body</span><span>Ø 92 × 12 mm</span></div>
          <div className={styles.stage}>
            <ResponsiveImage priority src="/labs/vortex-92/wheel.svg" className="block h-auto w-full" width={464} height={464}
              alt="A marks a round mounting hole, B a curved slot and C a triangle on the wheel spoke." />
            {choices.map(item => (
              <button type="button" key={item.id} data-try={item.id} aria-label={item.id.toUpperCase() + ' · ' + item.name}
                aria-pressed={choice === item} onClick={e => pick(item, e.isTrusted)}>{item.id.toUpperCase()}</button>
            ))}
          </div>
          <figcaption>Section at Z 7.5 mm · Top face projected from Z 12 mm</figcaption>
        </figure>
        <div className={styles.question}>
          <p className={styles.label}>01 / Inspect the wheel</p>
          <h1>Which gap would you close?</h1>
          <p>One face is missing. The other openings have a job to do. Pick a letter before you let Blender fill anything.</p>
          <div className={styles.choices}>
            {choices.map(item => (
              <button type="button" key={item.id} data-try={item.id} aria-pressed={choice === item}
                onClick={e => pick(item, e.isTrusted)}><span>{item.id.toUpperCase()}</span>{item.name}</button>
            ))}
          </div>
          <p id="reply" ref={reply} role="status">
            {choice?.reply ?? 'Hint · Follow the wall into the opening. Does the surface continue?'}
          </p>
          <noscript>Open the solution below to work through the example without JavaScript.</noscript>
        </div>
      </div>
      <details id="result" className={styles.result} ref={result}>
        <summary>See the answer, compare the slices and verify the ZIP</summary>
        <section className={styles.columns}>
          <figure>
            <div className={styles.tabs}>
              <button id="gap" type="button" aria-pressed={!patched} onClick={() => setPatched(false)}>Before repair</button>
              <button id="patch" type="button" aria-pressed={patched} onClick={() => setPatched(true)}>After repair</button>
            </div>
            <ResponsiveImage src={'/blog/repair-lab/blender-vortex-' + (patched ? 'patch' : 'gap') + '-practice.webp'}
              width={768} height={432} alt={patched ? 'The closed triangle beside the intact slot.' : 'Three edges selected around the missing triangle in Blender.'} />
            <figcaption aria-live="polite">{patched ? 'Blender · The patch restores the surface of the spoke.' : 'Blender · Three exposed edges outline the missing face.'}</figcaption>
          </figure>
          <div>
            <p className={styles.label}>02 / Compare the meshes</p>
            <h2>One face fixes three edges.</h2>
            <p>Choose C. Each side of the triangle touches just one face. The patch gives each side a second face. The slot and the screw hole already have walls that join the top to the underside.</p>
            <table aria-label="Original and patched wheel measurements">
              <thead><tr><th scope="col">Measurement</th><th scope="col">Before</th><th scope="col">After</th></tr></thead>
              <tbody>
                <tr><th scope="row">Triangles</th><td>41,915</td><td>41,916</td></tr>
                <tr><th scope="row">Boundary edges</th><td>3</td><td>0</td></tr>
                <tr><th scope="row">Layers</th><td>60</td><td>60</td></tr>
                <tr><th scope="row">Estimated PLA</th><td>28.75 g</td><td>28.75 g</td></tr>
              </tbody>
            </table>
          </div>
        </section>
        <div key={round}>{children}</div>
        <button type="button" className="mt-5" id="reset" onClick={reset}>Start over</button>
      </details>
    </>
  );
}

type Status = 'idle' | 'checking' | 'error' | 'pass';
const fallback = 'Could not run the check. Try again or use the Python verifier in the offline lesson.';

export function Verify() {
  const [result, setResult] = useState<{state: Status; message: string}>({state: 'idle', message: 'Only the original Vortex 92 practice ZIP is accepted.'});
  const active = useRef<AbortController | null>(null);
  useEffect(() => () => active.current?.abort(), []);

  async function check(file?: File) {
    if (active.current) return;
    const job = new AbortController();
    active.current = job;
    setResult({state: 'checking', message: 'Checking both meshes on this device…'});
    function finish(state: 'pass' | 'error', message: string) {
      if (job.signal.aborted) return;
      job.abort();
      active.current = null;
      setResult({ state, message });
      if (state === 'pass') trackEvent('vortex_pair_verified', { source: file ? 'local' : 'sample' });
    }
    const timer = window.setTimeout(() => finish('error', fallback), 30000);
    job.signal.addEventListener('abort', () => clearTimeout(timer));
    try {
      // The only download is the known public sample. Never pass file data to fetch or analytics.
      let input: Blob;
      if (file) input = file;
      else {
        const response = await fetch('/blog/vortex-92-repair.zip', { signal: job.signal });
        if (!response.ok) throw new Error();
        input = await response.blob();
      }
      if (job.signal.aborted) return;
      const worker = new Worker('/labs/vortex-92/verify.js');
      job.signal.addEventListener('abort', () => worker.terminate());
      worker.onmessage = ({ data }) => finish(data.ok ? 'pass' : 'error', data.message);
      worker.onerror = () => finish('error', fallback);
      worker.postMessage(input);
    } catch {
      finish('error', fallback);
    }
  }

  const busy = result.state === 'checking';
  return (
    <div className={styles.verifier}>
      <button type="button" id="sample" disabled={busy} onClick={() => check()}>Check the sample (1.45 MB)</button>
      <label htmlFor="zip">Or choose the original practice ZIP</label>
      <input id="zip" type="file" accept=".zip,application/zip" disabled={busy} onChange={e => {
        const file = e.target.files?.[0];
        e.target.value = '';
        if (file) void check(file);
      }} />
      <p role="status" id="status" data-state={result.state}>{result.message}</p>
    </div>
  );
}
