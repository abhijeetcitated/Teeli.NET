export type Cue = { id: string; start: number; end: number; text: string; gap?: number };
export type Marker = { label: string; original: string; dub: string; note: string };
export type Pair = { id: string; original?: Cue; dub?: Cue };
export const emptyMark: Marker = { label: '', original: '', dub: '', note: '' };

export function parseSrt(source: string): Cue[] {
  const chunks = source.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n').trim().split(/\n[ \t]*\n+/);
  if (!source.trim() || chunks.length > 5000) throw Error('Choose a nonempty SRT with up to 5,000 cues.');
  const ids = new Set<string>();
  const time = (value: string) => {
    const t = value.match(/^(\d{2,3}):([0-5]\d):([0-5]\d)[,.](\d{3})$/);
    return t ? ((+t[1] * 60 + +t[2]) * 60 + +t[3]) * 1000 + +t[4] : NaN;
  };
  let latest = 0;
  let lastStart = 0;
  return chunks.map((block, i) => {
    const [number, range, ...lines] = block.trim().split('\n');
    const id = number.trim();
    const [a, b, extra] = (range || '').trim().split(/\s*-->\s*/);
    const start = time(a || '');
    const end = time((b || '').split(/\s/)[0]);
    const text = lines.join(' ').trim();
    if (!/^\d{1,12}$/.test(id) || ids.has(id) || !text || extra !== undefined || !(end > start) || start < lastStart) {
      throw Error('Check block ' + (i + 1) + '. Use unique numeric IDs, ordered start times, valid ranges and caption text.');
    }
    const gap = i ? start - latest : undefined;
    lastStart = start;
    latest = Math.max(latest, end);
    ids.add(id);
    return { id, start, end, text, gap };
  });
}

export function compare(a: Cue[], b: Cue[]): Pair[] {
  const first = new Map(a.map(c => [c.id, c]));
  const second = new Map(b.map(c => [c.id, c]));
  return [...new Set([...first.keys(), ...second.keys()])].map(id => ({ id, original: first.get(id), dub: second.get(id) }))
    .sort((x,y) => (x.original ?? x.dub)!.start - (y.original ?? y.dub)!.start);
}

export function delta(a?: number, b?: number) {
  return a === undefined || b === undefined ? undefined : b - a;
}

export function toFrames(ms: number, fps: number) {
  return Math.sign(ms) * Math.round(Math.abs(ms) * fps / 1000);
}

export function markTime(s: string) {
  if (!/^\d{1,7}(\.\d{1,3})?$/.test(s.trim())) return undefined;
  return Math.round(Number(s) * 1000);
}

export function summary(data: { fps: number; duration: (number | undefined)[]; pairs: Pair[]; notes: Record<string, string>; marks: Marker[]; demo: boolean }) {
  const { fps, duration, pairs, notes, marks, demo } = data;
  const rows: (number | string | undefined)[][] = [
    ['Source', 'Type', 'Cue / beat', 'FPS', 'Original start ms', 'Dub start ms', 'Start delta ms', 'Start delta frames', 'Original end ms', 'Dub end ms', 'End delta ms', 'Original gap ms', 'Dub gap ms', 'Original caption', 'Dub caption', 'Note'],
  ];
  const tag = demo ? 'Practice' : 'Local review';
  if (duration.some(n => n !== undefined)) {
    rows.push([tag, 'Mix', '', fps, 0, 0, '', '', ...duration, delta(duration[0], duration[1]), '', '', '', '', '']);
  }
  for (const { id, original: a, dub: b } of pairs) {
    const drift = delta(a?.start, b?.start);
    rows.push([tag, 'Subtitle', id, fps, a?.start, b?.start, drift, drift === undefined ? '' : toFrames(drift, fps),
      a?.end, b?.end, delta(a?.end, b?.end), a?.gap, b?.gap, a?.text, b?.text, notes[id]]);
  }
  for (const m of marks) {
    if (!Object.values(m).some(Boolean)) continue;
    const a = markTime(m.original), b = markTime(m.dub);
    const drift = delta(a,b);
    rows.push([tag, 'Marker', m.label, fps, a, b, drift, drift === undefined ? '' : toFrames(drift, fps), '', '', '', '', '', '', '', m.note]);
  }
  return '\uFEFF' + rows.map(row => row.map(cell => {
    const raw = String(cell ?? '').replace(/[\r\n\0]/g, ' ');
    const safe = typeof cell === 'string' && /^[\s\uFEFF]*[=+@\-＝＋＠－]/u.test(raw) ? "'" + raw : raw;
    return '"' + safe.replace(/"/g, '""') + '"';
  }).join(',')).join('\r\n');
}

export const left = parseSrt('1\n00:00:00,200 --> 00:00:01,500\nWait.\n\n2\n00:00:02,000 --> 00:00:03,500\nOn three.\n\n3\n00:00:03,750 --> 00:00:05,000\nGo!');
export const right = parseSrt('1\n00:00:00,200 --> 00:00:01,900\nRuko.\n\n2\n00:00:02,250 --> 00:00:03,850\nTeen par.\n\n3\n00:00:03,750 --> 00:00:05,000\nChalo!');
