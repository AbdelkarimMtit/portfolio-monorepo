import { addDays } from '@/shared/lib/dates';

const DAYS_IN_WEEK = 7;

export function isMonth(value: string): boolean {
  return /^\d{4}-(0[1-9]|1[0-2])$/.test(value);
}

/** The month before or after, as `YYYY-MM`. */
export function shiftMonth(month: string, offset: number): string {
  const date = new Date(`${month}-01T00:00:00Z`);
  date.setUTCMonth(date.getUTCMonth() + offset);
  return date.toISOString().slice(0, 7);
}

/** The first day of the week that a day belongs to. */
export function getMonday(day: string): string {
  const daysSinceMonday = (new Date(`${day}T00:00:00Z`).getUTCDay() + 6) % DAYS_IN_WEEK;
  return addDays(day, -daysSinceMonday);
}

/** The days of a month in full weeks from Monday to Sunday, including days of the months around it. */
export function getCalendarDays(month: string): string[] {
  const last = addDays(`${shiftMonth(month, 1)}-01`, -1);
  const end = addDays(getMonday(last), DAYS_IN_WEEK);
  const days: string[] = [];
  for (let day = getMonday(`${month}-01`); day < end; day = addDays(day, 1)) days.push(day);
  return days;
}
