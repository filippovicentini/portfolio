// Year bar of the Experience section on phones: where each job sits on a time axis
// that runs from January of the first job's year to the current month.
// Used at build time (Experience.astro) and again in the browser, so an ongoing job
// keeps growing even if the site is not rebuilt.

type Span = { start: string; end: string | null };

const toMonth = (ym: string) => {
  const [y, m] = ym.split('-').map(Number);
  return y * 12 + (m - 1);
};

export function ganttLayout(jobs: Span[], now = new Date()) {
  const nowMonth = now.getFullYear() * 12 + now.getMonth();
  const firstYear = Math.min(...jobs.map((j) => Number(j.start.slice(0, 4))));
  const from = firstYear * 12;
  const to = nowMonth + 1; // the current month counts as worked
  const span = Math.max(to - from, 1);
  const pct = (m: number) => `${(((m - from) / span) * 100).toFixed(2)}%`;

  const bars = jobs.map((j) => {
    const s = toMonth(j.start);
    const e = (j.end ? toMonth(j.end) : nowMonth) + 1;
    return { left: pct(s), width: `${(((e - s) / span) * 100).toFixed(2)}%` };
  });

  const years: { label: string; left: string }[] = [];
  for (let y = firstYear; y * 12 < to; y++) years.push({ label: String(y), left: pct(y * 12) });

  return { bars, years };
}
