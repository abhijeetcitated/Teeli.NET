'use client';

import { useState } from 'react';
import { trackEvent } from '@/lib/analytics-ga4';
import { details, directions, empty, fair, formatCsv, opening, whole, type Shot } from './timing';
import styles from './planner.module.css';

const fields = [
  ['actor', 'Actor or subject', 'Who stays in frame?'],
  ['from', 'Camera start', 'Position and lens'],
  ['to', 'Camera end', 'Move and final lens'],
  ['aim', 'Aim at', 'Focus target'],
  ['cue', 'Voice or sound cue', 'What triggers the cut?'],
] as const;

export default function Planner() {
  const [shots, setShots] = useState<Shot[]>(opening);
  const [rate, setRate] = useState('24');
  const [active, setActive] = useState(1);
  const [edited, setEdited] = useState(false);
  const [notice, setNotice] = useState('');
  const fps = Number(rate);
  const validRate = fps >= 1 && fps <= 240;
  const rows = details(shots);
  const selected = rows.find(s => s.id === active) ?? rows[0];
  const validRows = rows.every(row => row.issues.length === 0);
  const ready = validRate && validRows;
  const count = rows.reduce((sum, row) => sum + row.count, 0);
  const last = rows[rows.length - 1];
  const seconds = (n: number) => validRate ? Number((n / fps).toFixed(3)) + ' s' : '—';

  function update(id: number, key: keyof Omit<Shot, 'id'>, value: string) {
    setEdited(true);
    setNotice('');
    setShots(current => current.map(row => row.id === id ? { ...row, [key]: value } : row));
  }

  function preset(next: Shot[]) {
    if (edited && !window.confirm('Replace the current sheet? Export a CSV first if you need a copy.')) return;
    setRate('24');
    setActive(next[0].id);
    setShots(next);
    setEdited(false);
    setNotice('');
  }

  function appendShot() {
    const id = Math.max(...shots.map(s => s.id)) + 1;
    const next = empty(id, last.end + 1, Math.round(fps * 2));
    setShots([...shots, next]);
    setEdited(true);
    setNotice('');
    setActive(id);
    requestAnimationFrame(() => document.getElementById('beat-' + id)?.focus());
  }

  function removeShot() {
    if (!window.confirm('Remove ' + (selected.label || 'this shot') + '? Later start frames stay where they are.')) return;
    const kept = shots.filter(row => row.id !== active);
    setActive(kept[Math.max(0, rows.indexOf(selected) - 1)].id);
    setShots(kept);
    setNotice('');
    setEdited(true);
  }

  function closeGaps() {
    let start = whole(shots[0].start);
    setShots(shots.map(shot => {
      const next = { ...shot, start: String(start) };
      start += whole(shot.frames);
      return next;
    }));
    setEdited(true);
    setNotice('Each shot now starts one frame after the previous shot ends.');
  }

  function download() {
    if (!ready) return;
    const csv = formatCsv(rows, fps);
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = 'blender-shots-' + rows[0].start + '-' + last.end + '.csv';
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    setNotice('Your CSV is ready. It includes the camera notes for every shot.');
    trackEvent('shot_export', { shot_count: rows.length, frame_count: count, fps });
  }

  return (
    <section aria-label="Shot list editor" className={styles.editor}>
      <div className={styles.controls}>
        <div className={styles.presets}>
          <button type="button" onClick={() => preset(opening)}>Opening</button>
          <button type="button" onClick={() => preset(fair)}>Fair scene</button>
          <button type="button" onClick={() => preset([empty(1, 1, 48)])}>Blank sheet</button>
        </div>
        <label className={styles.rate}>FPS
          <input type="number" min={1} max={240} step="any" inputMode="decimal" aria-invalid={!validRate}
            value={rate} onChange={e => { setRate(e.target.value); setEdited(true); setNotice(''); }} />
        </label>
        <button type="button" disabled={!ready} className={styles.primary} onClick={download}>Export CSV ↓</button>
      </div>
      <div className={styles.status} role="status">
        {!validRate ? 'Choose a frame rate between 1 and 240 fps.' : !validRows
          ? 'Fix the marked rows to export your shot list.'
          : <>{rows.length} {rows.length === 1 ? 'shot' : 'shots'} · Frames {whole(rows[0].start)}–{last.end} · {seconds(count)} at {fps} fps</>}
      </div>
      {ready && <div className={styles.strip} aria-label="Shot durations">
        {rows.map(row =>
          <button key={row.id} type="button" aria-pressed={row.id === active}
            style={{ flex: row.count + ' 0 0%' }}
            title={row.label + ' · ' + row.frames + ' frames'}
            aria-label={'Edit ' + row.label + ', ' + row.frames + ' frames'} onClick={() => setActive(row.id)}>
            <span>{row.label}</span>
          </button>)}
      </div>}
      <div className={styles.grid}>
        <div>
          <div className={styles.labels} aria-hidden="true">
            <span>Shot</span><span>Beat</span><span>Start</span><span>Frames</span><span>End</span><span>Time</span>
          </div>
          {rows.map((row, i) =>
            <div key={row.id} className={styles.row} data-active={row.id === active} onFocus={() => setActive(row.id)}>
              <div className={styles.cells}>
                <label><span>Shot</span>
                  <input aria-label={'Shot ' + (i + 1) + ' name'} value={row.label} maxLength={60}
                    onChange={e => update(row.id, 'label', e.target.value)} />
                </label>
                <label><span>Beat</span>
                  <input id={'beat-' + row.id} aria-label={'Shot ' + (i + 1) + ' beat'} value={row.beat} placeholder="What changes?"
                    onChange={e => update(row.id, 'beat', e.target.value)} />
                </label>
                {(['start', 'frames'] as const).map(key =>
                  <label key={key}><span>{key === 'start' ? 'Start' : 'Frames'}</span>
                    <input type="number" min={1} step={1} inputMode="numeric" aria-label={'Shot ' + (i + 1) + ' ' + key}
                      value={row[key]} onChange={e => update(row.id, key, e.target.value)} />
                  </label>)}
                <div><span>End</span>{row.valid ? row.end : '—'}</div>
                <div><span>Time</span>{row.valid ? seconds(row.count) : '—'}</div>
              </div>
              <button type="button" className={styles.edit} onClick={() => {
                setActive(row.id);
                document.getElementById('camera-details')?.focus();
              }}>
                Camera notes for {row.label || 'shot ' + (i + 1)} →
              </button>
              {row.issues.map(issue => <p className={styles.warning} key={issue}>{issue}</p>)}
              {row.axis && <p className={styles.warning}>Axis check. {row.actor} looks the other way. Can we see the turn?</p>}
            </div>)}
          <div className={styles.rowButtons}>
            <button type="button" disabled={!ready || last.end + Math.round(fps * 2) > 1_048_574} onClick={appendShot}>+ Add shot</button>
            {!validRows && rows.some(row => row.issues.some(v => v.startsWith('Gap') || v.startsWith('Overlap'))) &&
              <button type="button" disabled={!rows.every(row => row.valid)} onClick={closeGaps}>Close gaps and overlaps</button>}
          </div>
        </div>
        <section className={styles.details} id="camera-details" tabIndex={-1} aria-labelledby="shot-heading">
          <h2 id="shot-heading">{selected.label || 'Untitled'} · Camera notes</h2>
          {fields.map(([key, title, hint]) =>
            <label key={key}>{title}
              <input value={selected[key]} placeholder={hint}
                onChange={e => update(selected.id, key, e.target.value)} />
            </label>)}
          <label>Look direction
            <select value={selected.look} onChange={e => update(selected.id, 'look', e.target.value)}>
              {directions.map(d => <option key={d}>{d}</option>)}
            </select>
          </label>
          {rows.length > 1 && <button type="button" onClick={removeShot}>Remove this shot</button>}
        </section>
      </div>
      {notice && <p className={styles.status} role="status">{notice}</p>}
      <div className={styles.help}>
        <p>Changing fps keeps the frame numbers. Edit a shot’s frame count to change its duration.
          The axis warning checks for a left-to-right or right-to-left change by the same actor in adjacent shots.</p>
        <p>Edits stay in this tab until you reload or leave. Export a copy to keep your work.</p>
      </div>
    </section>
  );
}
