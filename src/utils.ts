import type { Sprint, TimeEntry } from './types';

export const newId = (): string => crypto.randomUUID();

/** Length of an entry in milliseconds (running entries count up to `now`). */
export function entryMs(entry: TimeEntry, now = Date.now()): number {
  const end = entry.end ? Date.parse(entry.end) : now;
  return Math.max(0, end - Date.parse(entry.start));
}

export const totalHours = (entries: TimeEntry[], now = Date.now()): number =>
  entries.reduce((sum, e) => sum + entryMs(e, now), 0) / 3_600_000;

/** 5400000 -> "1h 30m" */
export function formatDuration(ms: number): string {
  const totalMin = Math.floor(ms / 60_000);
  const h = Math.floor(totalMin / 60);
  const m = totalMin % 60;
  return h ? `${h}h ${m}m` : `${m}m`;
}

/** 5400000 -> "01:30:00" for the live timer. */
export function formatClock(ms: number): string {
  const s = Math.floor(ms / 1000);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${pad(Math.floor(s / 3600))}:${pad(Math.floor((s % 3600) / 60))}:${pad(s % 60)}`;
}

export const formatHours = (h: number): string => `${h.toFixed(1)}h`;

/** Local date as YYYY-MM-DD. */
export function toDateInput(d: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

/** Local time as HH:MM, for <input type="time">. */
export function toTimeInput(d: Date): string {
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

/** Combines a YYYY-MM-DD date and an HH:MM time (both local) into a Date. */
export const fromDateTimeInputs = (date: string, time: string): Date => new Date(`${date}T${time}`);

/** Monday 00:00 of the week containing `d`. */
export function startOfWeek(d: Date): Date {
  const result = new Date(d);
  result.setHours(0, 0, 0, 0);
  result.setDate(result.getDate() - ((result.getDay() + 6) % 7));
  return result;
}

/** True when today falls inside the sprint's date range. */
export const isActive = (s: Sprint, today = toDateInput(new Date())): boolean =>
  s.startDate <= today && today <= s.endDate;

/** The first sprint whose date range includes today, if any. */
export const activeSprint = (sprints: Sprint[]): Sprint | undefined => sprints.find((s) => isActive(s));
