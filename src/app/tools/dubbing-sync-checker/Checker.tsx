'use client';

import { useEffect, useRef, useState } from 'react';
import { trackEvent } from '@/lib/analytics-ga4';
import { compare, delta, emptyMark, left, markTime, parseSrt, right, summary, toFrames, type Cue, type Marker } from './timing';
import s from '../blender-shot-list/planner.module.css';
import c from './sync.module.css';

type Track = { cues: Cue[]; title?: string; audio?: string; duration?: number; url?: string };
const side = ['Original', 'Dub'];
const empty: Track[] = [{ cues: [] }, { cues: [] }];
const sample: Track[] = [{ cues: left }, { cues: right }];
const signed = (n: number) => (n > 0 ? '+' : '') + n;
const seconds = (n: number) => (n / 1000).toFixed(3);
function change(n?: number) {
  if (n === undefined) return '—';
  if (!n) return 'On time';
  return Math.abs(n) + ' ms ' + (n > 0 ? 'late' : 'early');
}
function pause(n?: number) {
  return n === undefined ? 'First cue' : n < 0 ? 'Overlap ' + -n + ' ms' : 'Gap ' + n + ' ms';
}

export default function Checker() {
  const [tracks, setTracks] = useState(sample);
  const [demo, setDemo] = useState(true);
  const [marks, setMarks] = useState<Marker[]>([{ ...emptyMark }]);
  const [notes, setNotes] = useState<Record<string,string>>({});
  const [fps, setFps] = useState(24);
  const [error, setError] = useState('');
  const [working, setWorking] = useState('');
  const [page, setPage] = useState(0);
  const players = useRef<(HTMLAudioElement | null)[]>([]);
  const urls = useRef<string[]>([]);
  const mounted = useRef(false);
  useEffect(() => {
    mounted.current = true;
    const list = urls.current;
    return () => {
      mounted.current = false;
      list.forEach(u => URL.revokeObjectURL(u));
    };
  }, []);
  const pairs = compare(tracks[0].cues, tracks[1].cues);
  const paired = pairs.filter(r => r.original && r.dub);
  const largest = Math.max(0,...paired.map(r => Math.abs(r.original!.start - r.dub!.start)));
  const invalid = marks.some(m => [m.original,m.dub].some((v,i) => v !== '' && (markTime(v) === undefined || markTime(v)! > (tracks[i].duration ?? Infinity))));
  const hasNotes = Object.values(notes).some(Boolean) || marks.some(m => Object.values(m).some(Boolean));
  function reset(useSample: boolean) {
    if ((hasNotes || (!demo && tracks.some(t=>t.cues.length || t.url))) && !window.confirm('Replace the current files and notes? Export a CSV first if you need them.')) return;
    urls.current.forEach(u => URL.revokeObjectURL(u));
    urls.current.length = 0;
    setTracks(useSample ? sample : empty);
    setMarks([{ ...emptyMark }]);
    setNotes({});
    setDemo(useSample);
    setPage(0);
    setError('');
  }
  async function load(file: File, i: number, audio: boolean) {
    setError('');
    if (hasNotes && (demo || (audio ? tracks[i].url : tracks[i].title)) && !window.confirm('Change files? This clears review notes and markers tied to the previous files.')) return;
    setWorking('Reading ' + side[i].toLowerCase() + (audio ? ' audio…' : ' captions…'));
    const next = (demo ? empty : tracks).map(t => ({ ...t }));
    const replacing = !!(demo || (audio ? next[i].url : next[i].title));
    try {
      if (audio) {
        if (file.size > 50 * 1024 * 1024) throw Error('Use a shorter audio excerpt under 50 MB.');
        const context = new OfflineAudioContext(1, 1, 24000);
        const buffer = await context.decodeAudioData(await file.arrayBuffer()).catch(() => null);
        if (!buffer?.duration) throw Error('Could not decode this audio. Try a PCM WAV or MP3 excerpt.');
        if (!mounted.current) return;
        if (urls.current[i]) URL.revokeObjectURL(urls.current[i]);
        urls.current[i] = URL.createObjectURL(file);
        next[i] = { ...next[i], audio: file.name, url: urls.current[i], duration: Math.round(buffer.duration * 1000) };
      } else {
        if (file.size > 2 * 1024 * 1024) throw Error('Use an SRT file under 2 MB.');
        const text = await file.text();
        if (text.includes('\uFFFD')) throw Error('Save this SRT using UTF-8 and try again.');
        next[i] = { ...next[i], cues: parseSrt(text), title: file.name };
      }
      if (replacing) { setMarks([{ ...emptyMark }]); setNotes({}); }
      setDemo(false);
      setPage(0);
      setTracks(next);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not read that file.');
    } finally {
      setWorking('');
    }
  }
  function marker(index: number, key: keyof Marker, value: string) {
    setMarks(marks.map((row, i) => index === i ? { ...row, [key]: value } : row));
  }
  function exportRows() {
    const csv = summary({ fps, duration: tracks.map(t => t.duration), pairs, notes, marks, demo });
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = demo ? 'practice-dubbing.csv' : 'dubbing-review.csv';
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 5000);
    if (!demo) trackEvent('sync_export');
  }
  const mix = delta(tracks[0].duration, tracks[1].duration);
  const ready = !working && !invalid && (pairs.length > 0 || hasNotes || tracks.some(t=>t.url));
  return (
    <section className={s.editor} aria-label="Dubbing review">
      <div className={s.controls}>
        <div className={s.presets}>
          <button type="button" disabled={!!working} onClick={()=>reset(true)}>Load example</button>
          <button type="button" disabled={!!working} onClick={()=>reset(false)}>Clear sheet</button>
        </div>
        <label className={s.rate}>Frame rate
          <select value={fps} onChange={e=>setFps(Number(e.target.value))}>
            {[23.976,24,25,29.97,30,48,50,59.94,60].map(n=><option key={n} value={n}>{n} fps</option>)}
          </select>
        </label>
        <button type="button" disabled={!ready} className={s.primary} onClick={exportRows}>Export review CSV</button>
      </div>
      <p role="status" className={s.status}>{working || (demo ? 'Example · Three practice cues. Pick any file to replace the sample.' : 'Local review · Keep this tab open until you export.')}</p>
      {error && <p className={s.warning} role="alert">{error} Your previous data is unchanged.</p>}
      <div className={c.tracks}>
        {tracks.map((t,i)=>(
          <section className={c.track} key={side[i]}>
            <h2>{side[i]} {t.duration !== undefined && <small>{seconds(t.duration)} s</small>}</h2>
            <div className={c.inputs}>
              {[true,false].map(audio=><label key={String(audio)}>
                {audio ? 'Audio' : 'SRT captions'}
                <input aria-label={side[i] + (audio ? ' audio' : ' SRT')} disabled={!!working} type="file"
                  accept={audio ? 'audio/*,.wav,.mp3,.m4a' : '.srt,application/x-subrip'}
                  onChange={e=>{ const f=e.target.files?.[0];e.target.value='';if (f) void load(f,i,audio); }} />
                <span>{audio ? t.audio : t.title}</span>
              </label>)}
            </div>
            {t.url && <audio key={t.url} controls src={t.url} aria-label={side[i] + ' playback'} ref={el=>{players.current[i]=el;}}
              onPlay={()=>players.current[1-i]?.pause()} />}
          </section>
        ))}
      </div>
      <div className={c.stats} aria-live="polite">
        <div>Dub length<strong>{mix === undefined ? 'Add both audio files' : mix===0 ? 'Same duration' : Math.abs(mix)+' ms '+(mix>0?'longer':'shorter')}</strong></div>
        <div>Matched cue IDs<strong>{paired.length} of {pairs.length}</strong></div>
        <div>Largest start shift<strong>{paired.length ? largest+' ms' : '—'}</strong></div>
      </div>
      <p className={c.hint}>Audio up to 50 MB per file. UTF-8 SRT up to 2 MB and 5,000 cues. Use the same cue IDs and timeline origin in both versions. The first file replaces the example.</p>
      {pairs.length>0 && <section className={c.block}>
        <h2>Compare the lines</h2>
        <p>Each gap runs from the last occupied subtitle time to the next start. Negative gaps appear as overlaps. A caption can stay on screen through a breath.</p>
        {pairs.slice(page*12,page*12+12).map(({id,original:a,dub:b})=>{
          const diff=delta(a?.start,b?.start);
          return <div className={c.row} key={id}>
            <div><b>Cue {id}</b><span>{diff===undefined ? 'Unmatched' : signed(toFrames(diff,fps))+' frames'}</span></div>
            {[a,b].map((cue,i)=><div key={side[i]}>
              <b>{side[i]}</b>
              {cue ? <>
                <span>{seconds(cue.start)} – {seconds(cue.end)} s</span>
                <p dir="auto">{cue.text}</p>
                <span className={(cue.gap??0)<0 ? c.warn : ''}>{pause(cue.gap)}</span>
                {cue.end > (tracks[i].duration ?? Infinity) && <span className={c.warn}>Ends after audio</span>}
                {tracks[i].url && cue.start < tracks[i].duration! && <button type="button" onClick={()=>{
                  const audio=players.current[i]; if (!audio) return;
                  audio.currentTime=cue.start/1000;
                  void audio.play().catch(()=>setError('Use the audio controls to play this cue.'));
                }}>Play from here</button>}
              </> : <span>Missing ID</span>}
            </div>)}
            <div><b>Start · {change(diff)}</b><span>End · {change(delta(a?.end,b?.end))}</span>
              <label>Review note<input aria-label={'Note for cue '+id} value={notes[id]??''} placeholder="Trim a pause?" maxLength={800}
                onChange={e=>setNotes({...notes,[id]:e.target.value})}/></label>
            </div>
          </div>;
        })}
        {pairs.length>12 && <div className={s.rowButtons}>
          <button disabled={!page} onClick={()=>setPage(page-1)}>Previous</button>
          {page+1} / {Math.ceil(pairs.length/12)}
          <button disabled={(page+1)*12>=pairs.length} onClick={()=>setPage(page+1)}>Next</button>
        </div>}
      </section>}
      <section className={c.block}>
        <h2>Mark a word or pause</h2>
        <p>Pause each player at the same sound and use its position, or type seconds with up to three decimal places. A positive offset means the dub lands later.</p>
        {marks.map((m,j)=>{
          const diff=delta(markTime(m.original),markTime(m.dub));
          return <div className={c.mark} key={j}>
            <label>Beat {j+1}<input placeholder="First clap" maxLength={160} value={m.label} onChange={e=>marker(j,'label',e.target.value)} /></label>
            {(['original','dub'] as const).map((key,i)=><div key={key}>
              <label>{side[i]} (s)<input aria-label={side[i]+' time '+(j+1)} inputMode="decimal" placeholder="0.000" value={m[key]} onChange={e=>marker(j,key,e.target.value)} /></label>
              {tracks[i].url && <button onClick={()=>{
                const a=players.current[i]; if (!a) return;
                a.pause(); marker(j,key,a.currentTime.toFixed(3));
              }}>Use {side[i].toLowerCase()} position</button>}
            </div>)}
            <label>Adjustment<input maxLength={800} placeholder="Shorten before clap" value={m.note} onChange={e=>marker(j,'note',e.target.value)} /></label>
            <div><b>{diff===undefined?'Awaiting times':signed(diff)+' ms · '+signed(toFrames(diff,fps))+' frames'}</b>
              <button onClick={()=>setMarks(marks.length===1?[{...emptyMark}]:marks.filter((_,k)=>k!==j))}>{marks.length===1?'Clear beat':'Remove beat'}</button></div>
          </div>;
        })}
        {invalid && <p className={c.warn} role="alert">Enter a valid time within the loaded clip, in seconds, with up to three decimals.</p>}
        <div className={s.rowButtons}><button onClick={()=>setMarks([...marks,{...emptyMark}])}>+ Add a beat</button>
          <button disabled={!ready} onClick={exportRows}>Save review CSV</button>
        </div>
      </section>
    </section>
  );
}
