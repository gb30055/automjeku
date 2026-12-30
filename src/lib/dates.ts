const MONTHS = ['janar', 'shkurt', 'mars', 'prill', 'maj', 'qershor', 'korrik', 'gusht', 'shtator', 'tetor', 'nëntor', 'dhjetor'];
const pad = (n: number) => String(n).padStart(2, '0');

/** Albanian dates, built by hand because phones do not always ship Albanian locale data. */
export function formatDay(iso: string): string {
  const d = new Date(iso);
  return `${d.getDate()} ${MONTHS[d.getMonth()]}`;
}

export function formatDayTime(iso: string): string {
  const d = new Date(iso);
  return `${formatDay(iso)}, ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function formatMonth(iso: string): string {
  const d = new Date(iso);
  const m = MONTHS[d.getMonth()];
  return `${m[0].toUpperCase()}${m.slice(1)} ${d.getFullYear()}`;
}
