const OFFICE_TIME_ZONE = 'Europe/Istanbul';
const OPENING_HOUR = 8;
const CLOSING_HOUR = 16;

/** Hafta içi 08:00–16:00; menüdeki metinle aynı saatler. */
export function isOfficeOpen(now = new Date()): boolean {
  const parts = new Intl.DateTimeFormat('en-GB', {
    weekday: 'short',
    hour: 'numeric',
    hourCycle: 'h23',
    timeZone: OFFICE_TIME_ZONE,
  }).formatToParts(now);
  const read = (type: 'weekday' | 'hour') =>
    parts.find((part) => part.type === type)?.value ?? '';

  const isWeekend = ['Sat', 'Sun'].includes(read('weekday'));
  const hour = Number(read('hour'));

  return !isWeekend && hour >= OPENING_HOUR && hour < CLOSING_HOUR;
}
