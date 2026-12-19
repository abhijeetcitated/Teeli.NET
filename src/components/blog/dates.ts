// Post dates are stored as display strings ("Oct 3, 2026"). This turns one into YYYY-MM-DD for <time dateTime>
// without a timezone shift (toISOString() would move a local-midnight date back a day east of UTC).
export function isoDate(display: string): string | undefined {
  const d = new Date(display);
  if (Number.isNaN(d.getTime())) return undefined;
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}
