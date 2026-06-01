import { useState } from 'react'
import MonthGrid from './MonthGrid.jsx'
import { addMonths, todayParts, MONTHS } from '../lib/calendar.js'

// Stateful container: owns the visible month and prev/next navigation.
// `initial` lets tests pin the starting month; defaults to the real today.
function Calendar({ initial, renderWeek }) {
  const start = initial ?? todayParts()
  const today = todayParts().iso
  const [view, setView] = useState({ year: start.year, month: start.month })

  const go = (delta) => setView((v) => addMonths(v.year, v.month, delta))

  return (
    <section className="calendar">
      <header className="calendar__nav">
        <button type="button" aria-label="Previous month" onClick={() => go(-1)}>
          ◄
        </button>
        <h2 className="calendar__title">
          {MONTHS[view.month]} {view.year}
        </h2>
        <button type="button" aria-label="Next month" onClick={() => go(1)}>
          ►
        </button>
      </header>

      <MonthGrid
        year={view.year}
        month={view.month}
        today={today}
        renderWeek={renderWeek}
      />
    </section>
  )
}

export default Calendar
