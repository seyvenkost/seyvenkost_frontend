import type { ISODate, ISODateTime } from "@/api/types";

/** Zona waktu bisnis SiKost (docs/AGENTS.md aturan 2). */
export const TZ = "Asia/Jakarta";

export const MONTH_SHORT = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
export const MONTH_LONG = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
];
const DAYS = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * Tanggal tanpa jam diolah sebagai kalender murni (UTC di dalam Date) supaya tidak
 * bergeser karena zona waktu browser.
 */
function parse(d: ISODate): Date {
  const [y, m, day] = d.slice(0, 10).split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, day));
}

function toISO(d: Date): ISODate {
  return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`;
}

export function addDays(d: ISODate, n: number): ISODate {
  const x = parse(d);
  x.setUTCDate(x.getUTCDate() + n);
  return toISO(x);
}

/** Selisih hari kalender a − b. */
export function diffDays(a: ISODate, b: ISODate): number {
  return Math.round((parse(a).getTime() - parse(b).getTime()) / 86_400_000);
}

/** "2026-12-05" → "5 Des" */
export function formatShort(d: ISODate): string {
  const x = parse(d);
  return `${x.getUTCDate()} ${MONTH_SHORT[x.getUTCMonth()]}`;
}

/** "2026-12-05" → "5 Des 2026" (tabel) */
export function formatDate(d: ISODate): string {
  const x = parse(d);
  return `${x.getUTCDate()} ${MONTH_SHORT[x.getUTCMonth()]} ${x.getUTCFullYear()}`;
}

/** "2026-12-05" → "Jumat, 5 Desember 2026" (detail) */
export function formatLong(d: ISODate): string {
  const x = parse(d);
  return `${DAYS[x.getUTCDay()]}, ${x.getUTCDate()} ${MONTH_LONG[x.getUTCMonth()]} ${x.getUTCFullYear()}`;
}

/** "2026-12-05" → "Jumat, 5 Des" */
export function formatDayShort(d: ISODate): string {
  const x = parse(d);
  return `${DAYS[x.getUTCDay()]}, ${x.getUTCDate()} ${MONTH_SHORT[x.getUTCMonth()]}`;
}

/** "2026-12-01" atau "2026-12" → "Desember 2026" */
export function formatPeriod(p: string): string {
  const [y, m] = p.split("-").map(Number);
  return `${MONTH_LONG[m - 1]} ${y}`;
}

/** "2026-12" → "Desember" */
export function monthName(p: string): string {
  return MONTH_LONG[Number(p.split("-")[1]) - 1];
}

const jakartaParts = new Intl.DateTimeFormat("en-CA", {
  timeZone: TZ,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

function partsOf(t: ISODateTime) {
  const p = Object.fromEntries(jakartaParts.formatToParts(new Date(t)).map((x) => [x.type, x.value]));
  return { date: `${p.year}-${p.month}-${p.day}`, time: `${p.hour}:${p.minute}` };
}

/** Waktu UTC → tanggal kalender di Asia/Jakarta. */
export function jakartaDate(t: ISODateTime): ISODate {
  return partsOf(t).date;
}

/** "2026-12-10T01:05:00Z" → "10 Des, 08:05" (WIB) */
export function formatDateTime(t: ISODateTime): string {
  const { date, time } = partsOf(t);
  return `${formatShort(date)}, ${time}`;
}

/** "2026-12-10T01:05:00Z" → "08:05" (WIB) */
export function formatTime(t: ISODateTime): string {
  return partsOf(t).time;
}
