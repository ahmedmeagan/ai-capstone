// Pure calendar/date helpers. `month` is 0-indexed (0 = January), matching
// the JS Date convention, so there is no off-by-one conversion anywhere.

export const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

const pad = (n) => String(n).padStart(2, '0');

// Format y/m/d (month 0-indexed) as 'YYYY-MM-DD'.
export function toISODate(year, month, day) {
  return `${year}-${pad(month + 1)}-${pad(day)}`;
}

// A 6-row x 7-column matrix of day cells covering the given month.
// Weeks start on Sunday. Cells outside the month are flagged inMonth: false.
export function buildMonthMatrix(year, month) {
  const firstWeekday = new Date(Date.UTC(year, month, 1)).getUTCDay();
  const weeks = [];
  for (let w = 0; w < 6; w++) {
    const week = [];
    for (let d = 0; d < 7; d++) {
      const offset = w * 7 + d - firstWeekday;
      const cur = new Date(Date.UTC(year, month, 1 + offset));
      week.push({
        iso: toISODate(cur.getUTCFullYear(), cur.getUTCMonth(), cur.getUTCDate()),
        day: cur.getUTCDate(),
        inMonth: cur.getUTCMonth() === month,
        weekday: cur.getUTCDay(),
      });
    }
    weeks.push(week);
  }
  return weeks;
}

// Shift a year/month by `delta` months, normalizing year rollover.
export function addMonths(year, month, delta) {
  const d = new Date(Date.UTC(year, month + delta, 1));
  return { year: d.getUTCFullYear(), month: d.getUTCMonth() };
}

// All ISO dates from `start` to `end` inclusive (e.g. multi-day events).
// Returns just [start] when end is missing or not after start.
export function datesInRange(start, end) {
  if (!end || end <= start) return [start]
  const [sy, sm, sd] = start.split('-').map(Number)
  const [ey, em, ed] = end.split('-').map(Number)
  const endUTC = Date.UTC(ey, em - 1, ed)
  const out = []
  let cur = Date.UTC(sy, sm - 1, sd)
  let guard = 0
  while (cur <= endUTC && guard < 400) {
    const dt = new Date(cur)
    out.push(toISODate(dt.getUTCFullYear(), dt.getUTCMonth(), dt.getUTCDate()))
    cur += 86400000
    guard += 1
  }
  return out
}

// Format a 24h "HH:MM" string as 12-hour with AM/PM, e.g. "17:30" -> "5:30 PM".
export function to12h(hhmm) {
  if (!hhmm) return ''
  const [h, m] = hhmm.split(':').map(Number)
  const period = h >= 12 ? 'PM' : 'AM'
  const h12 = h % 12 === 0 ? 12 : h % 12
  return `${h12}:${String(m).padStart(2, '0')} ${period}`
}

// Today's parts in the user's local timezone (so "today" matches their wall clock).
export function todayParts(now = new Date()) {
  const year = now.getFullYear();
  const month = now.getMonth();
  const day = now.getDate();
  return { year, month, day, iso: toISODate(year, month, day) };
}
