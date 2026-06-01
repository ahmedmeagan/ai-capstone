import { render, screen } from '@testing-library/react'
import MonthGrid from './MonthGrid.jsx'

test('labels the grid with the month and year', () => {
  render(<MonthGrid year={2026} month={5} />)
  expect(screen.getByRole('grid', { name: 'June 2026' })).toBeInTheDocument()
})

test('renders seven weekday column headers', () => {
  render(<MonthGrid year={2026} month={5} />)
  const headers = screen.getAllByRole('columnheader')
  expect(headers).toHaveLength(7)
  expect(headers[0]).toHaveTextContent('Sun')
})

test('renders 42 day cells', () => {
  render(<MonthGrid year={2026} month={5} />)
  expect(screen.getAllByRole('gridcell')).toHaveLength(42)
})

test('marks the matching day as today via aria-current', () => {
  const { container } = render(
    <MonthGrid year={2026} month={5} today="2026-06-15" />
  )
  const todayCell = container.querySelector('[data-date="2026-06-15"]')
  expect(todayCell).toHaveAttribute('aria-current', 'date')
  expect(todayCell).toHaveClass('day-cell--today')
})

test('mutes days outside the current month', () => {
  const { container } = render(<MonthGrid year={2026} month={5} />)
  // May 31 leads June 2026 and is out of month.
  expect(container.querySelector('[data-date="2026-05-31"]')).toHaveClass(
    'day-cell--muted'
  )
})

test('uses renderWeek to draw an events overlay per week', () => {
  render(
    <MonthGrid
      year={2026}
      month={5}
      renderWeek={(week) =>
        week.some((c) => c.iso === '2026-06-15') ? <span>PARTY</span> : null
      }
    />
  )
  // The week containing June 15 gets the overlay content.
  expect(screen.getByText('PARTY')).toBeInTheDocument()
})
