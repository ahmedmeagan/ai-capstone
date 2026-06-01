// Event domain model: validation + normalization.
// An event is: { id, title, date, category, time?, notes?, who? }
// `who` is an array of family-member ids (an event can involve several people).

export const CATEGORIES = [
  'sports',
  'school',
  'party',
  'doctor',
  'dentist',
  'other',
];

// Family member ids an event can be tagged with. Keep in sync with the
// frontend roster in src/sprites/family.js (PERSON_IDS).
export const PEOPLE = ['khalid', 'azmi', 'shafil', 'meagan'];

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/; // 24h HH:MM

function isValidDate(value) {
  if (typeof value !== 'string' || !DATE_RE.test(value)) return false;
  const [y, m, d] = value.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  // Reject things like 2025-02-30 that roll over.
  return (
    dt.getUTCFullYear() === y &&
    dt.getUTCMonth() === m - 1 &&
    dt.getUTCDate() === d
  );
}

// Validate an incoming event payload. Returns { errors: string[] }.
export function validateEvent(payload) {
  const errors = [];
  if (payload == null || typeof payload !== 'object') {
    return { errors: ['body must be a JSON object'] };
  }

  const { title, date, category, time, notes, who, endDate } = payload;

  if (typeof title !== 'string' || title.trim() === '') {
    errors.push('title is required');
  }
  if (!isValidDate(date)) {
    errors.push('date is required and must be YYYY-MM-DD');
  }
  if (endDate !== undefined && endDate !== '') {
    if (!isValidDate(endDate)) {
      errors.push('endDate must be YYYY-MM-DD when provided');
    } else if (isValidDate(date) && endDate < date) {
      errors.push('endDate must be on or after date');
    }
  }
  if (!CATEGORIES.includes(category)) {
    errors.push(`category must be one of: ${CATEGORIES.join(', ')}`);
  }
  if (time !== undefined && time !== '' && !TIME_RE.test(time)) {
    errors.push('time must be HH:MM (24h) when provided');
  }
  if (notes !== undefined && typeof notes !== 'string') {
    errors.push('notes must be a string when provided');
  }
  if (who !== undefined && who !== '') {
    const list = Array.isArray(who) ? who : [who];
    if (!list.every((id) => PEOPLE.includes(id))) {
      errors.push(`who may only contain: ${PEOPLE.join(', ')}`);
    }
  }

  return { errors };
}

// Produce a clean, stored representation of a valid payload (drops extras).
export function normalizeEvent(payload) {
  const event = {
    title: payload.title.trim(),
    date: payload.date,
    category: payload.category,
  };
  if (payload.time) event.time = payload.time;
  // Only store endDate when it actually extends past the start (multi-day).
  if (payload.endDate && payload.endDate > payload.date) {
    event.endDate = payload.endDate;
  }
  if (payload.notes) event.notes = payload.notes.trim();
  if (payload.who) {
    const list = (Array.isArray(payload.who) ? payload.who : [payload.who]).filter(
      (id) => PEOPLE.includes(id)
    );
    if (list.length) event.who = list;
  }
  return event;
}
