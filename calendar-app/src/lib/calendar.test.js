import {
  toISODate,
  buildMonthMatrix,
  addMonths,
  todayParts,
  to12h,
  datesInRange,
  WEEKDAYS,
  MONTHS,
} from './calendar.js'

describe('datesInRange', () => {
  test('returns just the start when there is no end', () => {
    expect(datesInRange('2026-06-03')).toEqual(['2026-06-03'])
  })
  test('returns an inclusive range', () => {
    expect(datesInRange('2026-06-03', '2026-06-06')).toEqual([
      '2026-06-03',
      '2026-06-04',
      '2026-06-05',
      '2026-06-06',
    ])
  })
  test('spans across month boundaries', () => {
    expect(datesInRange('2026-06-29', '2026-07-02')).toEqual([
      '2026-06-29',
      '2026-06-30',
      '2026-07-01',
      '2026-07-02',
    ])
  })
  test('treats an end before the start as a single day', () => {
    expect(datesInRange('2026-06-10', '2026-06-05')).toEqual(['2026-06-10'])
  })
})

describe('to12h', () => {
  test('converts 24h times to 12h with AM/PM', () => {
    expect(to12h('17:30')).toBe('5:30 PM')
    expect(to12h('09:05')).toBe('9:05 AM')
  })
  test('handles midnight and noon', () => {
    expect(to12h('00:00')).toBe('12:00 AM')
    expect(to12h('12:00')).toBe('12:00 PM')
  })
  test('returns empty string for no time', () => {
    expect(to12h('')).toBe('')
    expect(to12h(undefined)).toBe('')
  })
});

describe('toISODate', () => {
  test('zero-pads and converts 0-indexed month', () => {
    expect(toISODate(2026, 0, 1)).toBe('2026-01-01');
    expect(toISODate(2026, 11, 25)).toBe('2026-12-25');
  });
});

describe('buildMonthMatrix', () => {
  // June 2026: June 1 is a Monday.
  const june = buildMonthMatrix(2026, 5);

  test('is always 6 weeks of 7 days', () => {
    expect(june).toHaveLength(6);
    june.forEach((week) => expect(week).toHaveLength(7));
  });

  test('every row starts on Sunday and ends on Saturday', () => {
    june.forEach((week) => {
      expect(week[0].weekday).toBe(0);
      expect(week[6].weekday).toBe(6);
    });
  });

  test('leads with trailing days of the previous month', () => {
    // Sunday before Mon Jun 1, 2026 is Sun May 31.
    expect(june[0][0]).toMatchObject({ iso: '2026-05-31', inMonth: false });
    expect(june[0][1]).toMatchObject({ iso: '2026-06-01', day: 1, inMonth: true });
  });

  test('flags in-month days and includes the last day', () => {
    const allCells = june.flat();
    const inMonth = allCells.filter((c) => c.inMonth);
    expect(inMonth).toHaveLength(30); // June has 30 days
    expect(inMonth[0].iso).toBe('2026-06-01');
    expect(inMonth[inMonth.length - 1].iso).toBe('2026-06-30');
  });

  test('handles February in a leap year (2028)', () => {
    const feb = buildMonthMatrix(2028, 1).flat().filter((c) => c.inMonth);
    expect(feb).toHaveLength(29);
    expect(feb[feb.length - 1].iso).toBe('2028-02-29');
  });
});

describe('addMonths', () => {
  test('moves forward within a year', () => {
    expect(addMonths(2026, 5, 1)).toEqual({ year: 2026, month: 6 });
  });
  test('rolls over the year going forward', () => {
    expect(addMonths(2026, 11, 1)).toEqual({ year: 2027, month: 0 });
  });
  test('rolls over the year going backward', () => {
    expect(addMonths(2026, 0, -1)).toEqual({ year: 2025, month: 11 });
  });
});

describe('todayParts', () => {
  test('derives parts and iso from an injected date', () => {
    const fixed = new Date(2026, 6, 4); // local July 4, 2026
    expect(todayParts(fixed)).toEqual({
      year: 2026,
      month: 6,
      day: 4,
      iso: '2026-07-04',
    });
  });
});

describe('constants', () => {
  test('have the expected shapes', () => {
    expect(WEEKDAYS).toHaveLength(7);
    expect(MONTHS).toHaveLength(12);
    expect(MONTHS[0]).toBe('January');
  });
});
