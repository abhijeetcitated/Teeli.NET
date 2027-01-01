export const samples = [
  { id: 'S159', name: 'Ceiling', start: 12047, count: 36, elapsed: 55.43, log: 'ceiling.log' },
  { id: 'S26', name: 'Fair entrance', start: 2118, count: 87, elapsed: 443.42, log: 'opening.log' },
  { id: 'S45', name: 'Crowd reaction', start: 3421, count: 95, elapsed: 516.28, log: 'live0.log' },
];

export type Machine = {
  label: string;
  measured: string;
  elapsed: string;
  workers: string;
  overhead: string;
  rate: string;
  fee: string;
};

export const blank: Machine = {
  label: '', measured: '1', elapsed: '', workers: '1', overhead: '0', rate: '', fee: '0',
};

export function example(sample: typeof samples[number]) {
  return { label: '100 Points · ' + sample.id, measured: String(sample.count), elapsed: String(sample.elapsed) };
}

function numeric(value: string, positive = false, integer = false) {
  const n = Number(value);
  return !!value.trim() && Number.isFinite(n) && (positive ? n > 0 : n >= 0) &&
    (!integer || Number.isSafeInteger(n));
}

export function timing(frames: string, fps: string, retry: string, deadline: string) {
  if (!numeric(frames, true, true) || !numeric(fps, true) || !numeric(retry) ||
    (deadline !== '' && !numeric(deadline, true))) return null;
  const original = Number(frames);
  const extra = Math.ceil(original * Number(retry) / 100);
  const duration = original / Number(fps);
  const limit = deadline === '' ? null : Number(deadline) * 60;
  if (!Number.isSafeInteger(original + extra) || !Number.isFinite(duration) ||
    (limit !== null && !Number.isFinite(limit))) return null;
  return { original, extra, total: original + extra, duration, limit };
}

export function estimate(plan: ReturnType<typeof timing>, m: Machine) {
  if (!plan || !numeric(m.measured, true, true) || !numeric(m.elapsed, true) ||
    !numeric(m.workers, true, true) || !numeric(m.overhead) ||
    (m.rate !== '' && !numeric(m.rate)) || !numeric(m.fee)) return null;
  const perFrame = Number(m.elapsed) / Number(m.measured);
  const parallel = Math.min(plan.total, Number(m.workers));
  const overhead = Number(m.overhead) * 60;
  const render = Math.ceil(plan.total / parallel) * perFrame;
  const elapsed = render + overhead;
  const workerHours = plan.total * perFrame / 3600;
  const cost = m.rate === '' ? null : Number(m.rate) * workerHours + Number(m.fee);
  if (!Number.isFinite(elapsed) || !Number.isFinite(workerHours) ||
    (cost !== null && !Number.isFinite(cost))) return null;
  const available = plan.limit === null ? null : Math.floor((plan.limit - overhead) / perFrame);
  const needed = available === null ? null : available < 1 ? 0 : Math.ceil(plan.total / available);
  return { perFrame, elapsed, workerHours, cost, needed, parallel };
}

export function duration(seconds: number) {
  const rounded = Math.round(seconds);
  const h = Math.floor(rounded / 3600);
  const m = Math.floor(rounded / 60) % 60;
  const s = rounded % 60;
  return h ? h + 'h ' + m + 'm ' + s + 's' : m ? m + 'm ' + s + 's' : rounded ? s + 's' : '<1s';
}
