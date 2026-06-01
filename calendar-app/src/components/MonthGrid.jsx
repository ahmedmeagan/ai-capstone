import { buildMonthMatrix, WEEKDAYS, MONTHS } from '../lib/calendar.js'

// Presentational month grid. `today` highlights the current day. `renderWeek`
// lets a parent draw an events overlay across each week's 7 columns (so events
// can span multiple days as a single bar) without this component knowing about
// event shape.
function MonthGrid({ year, month, today, renderWeek }) {
  const weeks = buildMonthMatrix(year, month)

  return (
    <div className="month-grid" role="grid" aria-label={`${MONTHS[month]} ${year}`}>
      <div className="month-grid__header" role="row">
        {WEEKDAYS.map((w) => (
          <div key={w} className="month-grid__weekday" role="columnheader">
            {w}
          </div>
        ))}
      </div>

      {weeks.map((week, i) => (
        <div key={i} className="month-grid__week" role="row">
          {week.map((cell) => {
            const isToday = cell.iso === today
            const classes = [
              'day-cell',
              cell.inMonth ? '' : 'day-cell--muted',
              isToday ? 'day-cell--today' : '',
            ]
              .filter(Boolean)
              .join(' ')

            return (
              <div
                key={cell.iso}
                className={classes}
                role="gridcell"
                data-date={cell.iso}
                aria-current={isToday ? 'date' : undefined}
              >
                <span className="day-cell__number">{cell.day}</span>
              </div>
            )
          })}

          {renderWeek ? (
            <div className="month-grid__events">{renderWeek(week)}</div>
          ) : null}
        </div>
      ))}
    </div>
  )
}

export default MonthGrid
