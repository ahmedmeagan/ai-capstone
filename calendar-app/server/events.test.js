/**
 * @jest-environment node
 */
import { validateEvent, normalizeEvent, CATEGORIES, PEOPLE } from './events.js';

describe('validateEvent', () => {
  const valid = { title: 'Soccer practice', date: '2026-06-15', category: 'sports' };

  test('accepts a minimal valid event', () => {
    expect(validateEvent(valid).errors).toEqual([]);
  });

  test('accepts optional time and notes', () => {
    expect(
      validateEvent({ ...valid, time: '17:30', notes: 'Bring cleats' }).errors
    ).toEqual([]);
  });

  test('rejects a non-object body', () => {
    expect(validateEvent(null).errors.length).toBeGreaterThan(0);
    expect(validateEvent('nope').errors.length).toBeGreaterThan(0);
  });

  test('requires a non-empty title', () => {
    expect(validateEvent({ ...valid, title: '   ' }).errors).toContain(
      'title is required'
    );
  });

  test('requires a valid YYYY-MM-DD date', () => {
    expect(validateEvent({ ...valid, date: '6/15/2026' }).errors).toContain(
      'date is required and must be YYYY-MM-DD'
    );
  });

  test('rejects calendar-invalid dates that roll over', () => {
    expect(validateEvent({ ...valid, date: '2026-02-30' }).errors).toContain(
      'date is required and must be YYYY-MM-DD'
    );
  });

  test('requires a known category', () => {
    expect(validateEvent({ ...valid, category: 'concert' }).errors.length).toBe(1);
    for (const c of CATEGORIES) {
      expect(validateEvent({ ...valid, category: c }).errors).toEqual([]);
    }
  });

  test('rejects malformed time', () => {
    expect(validateEvent({ ...valid, time: '25:00' }).errors).toContain(
      'time must be HH:MM (24h) when provided'
    );
  });

  test('allows an absent or empty who tag', () => {
    expect(validateEvent(valid).errors).toEqual([]);
    expect(validateEvent({ ...valid, who: '' }).errors).toEqual([]);
  });

  test('accepts an array of known family members as who', () => {
    expect(validateEvent({ ...valid, who: PEOPLE }).errors).toEqual([]);
    expect(validateEvent({ ...valid, who: ['khalid', 'azmi'] }).errors).toEqual(
      []
    );
  });

  test('still accepts a single who string (legacy)', () => {
    expect(validateEvent({ ...valid, who: 'khalid' }).errors).toEqual([]);
  });

  test('rejects a who list containing an unknown id', () => {
    expect(
      validateEvent({ ...valid, who: ['khalid', 'grandma'] }).errors
    ).toContain(`who may only contain: ${PEOPLE.join(', ')}`);
  });

  test('accepts an endDate on or after the start date', () => {
    expect(validateEvent({ ...valid, endDate: '2026-06-17' }).errors).toEqual([])
    expect(validateEvent({ ...valid, endDate: valid.date }).errors).toEqual([])
  })

  test('rejects an endDate before the start date', () => {
    expect(validateEvent({ ...valid, endDate: '2026-06-01' }).errors).toContain(
      'endDate must be on or after date'
    )
  })

  test('supports the doctor and dentist categories', () => {
    expect(CATEGORIES).toEqual(
      expect.arrayContaining(['doctor', 'dentist'])
    );
    expect(validateEvent({ ...valid, category: 'doctor' }).errors).toEqual([]);
    expect(validateEvent({ ...valid, category: 'dentist' }).errors).toEqual([]);
  });
});

describe('normalizeEvent', () => {
  test('trims title/notes and drops empty optionals', () => {
    const out = normalizeEvent({
      title: '  Birthday party  ',
      date: '2026-07-04',
      category: 'party',
      notes: '  cake  ',
    });
    expect(out).toEqual({
      title: 'Birthday party',
      date: '2026-07-04',
      category: 'party',
      notes: 'cake',
    });
    expect(out).not.toHaveProperty('time');
  });

  test('strips unknown fields', () => {
    const out = normalizeEvent({
      title: 'x',
      date: '2026-07-04',
      category: 'other',
      hacker: 'pwn',
    });
    expect(out).not.toHaveProperty('hacker');
  });

  test('stores who as an array and drops unknown ids', () => {
    const out = normalizeEvent({
      title: 'Soccer',
      date: '2026-07-04',
      category: 'sports',
      who: ['khalid', 'azmi', 'grandma'],
    });
    expect(out.who).toEqual(['khalid', 'azmi']);
  });

  test('stores endDate only when it extends past the start', () => {
    const multi = normalizeEvent({
      title: 'Trip',
      date: '2026-07-01',
      category: 'other',
      endDate: '2026-07-04',
    })
    expect(multi.endDate).toBe('2026-07-04')

    const single = normalizeEvent({
      title: 'Trip',
      date: '2026-07-01',
      category: 'other',
      endDate: '2026-07-01',
    })
    expect(single).not.toHaveProperty('endDate')
  })

  test('promotes a legacy single who string to an array', () => {
    const out = normalizeEvent({
      title: 'x',
      date: '2026-07-04',
      category: 'sports',
      who: 'meagan',
    });
    expect(out.who).toEqual(['meagan']);
  });
});
