import type { DayHours, WeeklySchedule } from "@/shared/types/restaurant";

function toMinutes(time: string): number {
  const [hours, minutes] = time.split(":").map(Number);
  return hours * 60 + minutes;
}

/**
 * Whether a restaurant is open at `now`, supporting schedules that cross midnight.
 */
export function isOpenNow(
  openingTime: string,
  closingTime: string,
  now = new Date(),
): boolean {
  const nowMinutes = now.getHours() * 60 + now.getMinutes();
  const opening = toMinutes(openingTime);
  const closing = toMinutes(closingTime);

  if (closing < opening) {
    return nowMinutes >= opening || nowMinutes <= closing;
  }
  return nowMinutes >= opening && nowMinutes <= closing;
}

/** Hours of the day of `date`, or `null` when that day has none loaded. */
export function hoursOn(schedule: WeeklySchedule, date: Date): DayHours | null {
  // `getDay()` starts on Sunday; the schedule starts on Monday.
  return schedule[(date.getDay() + 6) % 7] ?? null;
}

/**
 * Whether a restaurant of the backend catalog is open at `now`. Like the
 * backend, a day without hours loaded counts as closed.
 */
export function isScheduleOpen(schedule: WeeklySchedule, now = new Date()) {
  const hours = hoursOn(schedule, now);
  return hours !== null && isOpenNow(hours.openingTime, hours.closingTime, now);
}
