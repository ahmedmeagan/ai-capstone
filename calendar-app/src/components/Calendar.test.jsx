import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import Calendar from './Calendar.jsx'

const start = { year: 2026, month: 5 } // June 2026

test('renders the initial month title', () => {
  render(<Calendar initial={start} />)
  expect(screen.getByRole('heading', { name: 'June 2026' })).toBeInTheDocument()
})

test('advances to the next month', async () => {
  const user = userEvent.setup()
  render(<Calendar initial={start} />)
  await user.click(screen.getByRole('button', { name: 'Next month' }))
  expect(screen.getByRole('heading', { name: 'July 2026' })).toBeInTheDocument()
})

test('goes back across a year boundary', async () => {
  const user = userEvent.setup()
  render(<Calendar initial={{ year: 2026, month: 0 }} />)
  await user.click(screen.getByRole('button', { name: 'Previous month' }))
  expect(
    screen.getByRole('heading', { name: 'December 2025' })
  ).toBeInTheDocument()
})
