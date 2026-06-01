import {
  render,
  screen,
  within,
  waitFor,
  fireEvent,
} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import EventCalendar from './EventCalendar.jsx'
import { todayParts } from '../lib/calendar.js'

function nextDay(iso) {
  const [y, m, d] = iso.split('-').map(Number)
  const dt = new Date(Date.UTC(y, m - 1, d + 1))
  const p = (n) => String(n).padStart(2, '0')
  return `${dt.getUTCFullYear()}-${p(dt.getUTCMonth() + 1)}-${p(dt.getUTCDate())}`
}

const res = (status, data) => ({
  ok: status >= 200 && status < 300,
  status,
  json: async () => data,
})

// A fake API backed by an in-test store, exercised through the real api.js.
function installFakeApi() {
  const store = []
  let nextId = 1
  global.fetch = jest.fn((url, options) => {
    const method = options?.method ?? 'GET'
    if (method === 'GET') return Promise.resolve(res(200, [...store]))
    if (method === 'POST') {
      const created = { id: `evt-${nextId++}`, ...JSON.parse(options.body) }
      store.push(created)
      return Promise.resolve(res(201, created))
    }
    if (method === 'PUT') {
      const id = url.split('/').pop()
      const idx = store.findIndex((e) => e.id === id)
      const updated = { ...store[idx], ...JSON.parse(options.body), id }
      store[idx] = updated
      return Promise.resolve(res(200, updated))
    }
    if (method === 'DELETE') return Promise.resolve(res(204))
    return Promise.resolve(res(404, {}))
  })
  return store
}

afterEach(() => {
  delete global.fetch
})

test('adds an event and shows it on the matching calendar day', async () => {
  installFakeApi()
  const user = userEvent.setup()
  const { container } = render(<EventCalendar />)

  // Initial load: no event pills yet.
  await waitFor(() => expect(global.fetch).toHaveBeenCalled())
  expect(screen.queryByTestId('event-pill')).not.toBeInTheDocument()

  // The date input defaults to today, which is the month on screen.
  await user.type(screen.getByLabelText('Title'), 'Birthday Bash')
  await user.click(screen.getByRole('button', { name: 'Add Event' }))

  await screen.findByText('Birthday Bash')

  // The bar starts on today and spans a single day.
  const bar = container.querySelector('[data-testid="event-pill"]')
  expect(bar).toHaveAttribute('data-start', todayParts().iso)
  expect(bar).toHaveAttribute('data-span', '1')
})

test('shows a sprite per tagged person on the event pill', async () => {
  installFakeApi()
  const user = userEvent.setup()
  const { container } = render(<EventCalendar />)

  await user.type(screen.getByLabelText('Title'), 'Family Outing')
  await user.click(screen.getByRole('button', { name: 'Who' })) // open dropdown
  await user.click(screen.getByRole('checkbox', { name: 'Khalid' }))
  await user.click(screen.getByRole('checkbox', { name: 'Azmi' }))
  await user.click(screen.getByRole('button', { name: 'Add Event' }))

  await screen.findByText('Family Outing')
  // The pill renders both tagged sprites.
  const pill = container.querySelector('[data-testid="event-pill"]')
  expect(within(pill).getByRole('img', { name: 'Khalid' })).toBeInTheDocument()
  expect(within(pill).getByRole('img', { name: 'Azmi' })).toBeInTheDocument()
  // ...and a full-text tooltip (so truncated pills are readable on hover).
  expect(pill).toHaveAttribute('title', expect.stringContaining('Family Outing'))
  expect(pill.getAttribute('title')).toContain('Khalid, Azmi')
})

test('deletes an event from the calendar', async () => {
  installFakeApi()
  const user = userEvent.setup()
  render(<EventCalendar />)

  await user.type(screen.getByLabelText('Title'), 'Checkup Visit')
  await user.click(screen.getByRole('button', { name: 'Add Event' }))
  await screen.findByText('Checkup Visit')

  await user.click(screen.getByRole('button', { name: 'Delete Checkup Visit' }))
  await waitFor(() =>
    expect(screen.queryByText('Checkup Visit')).not.toBeInTheDocument()
  )
})

test('double-clicking an event opens it for editing and saves changes', async () => {
  installFakeApi()
  const user = userEvent.setup()
  render(<EventCalendar />)

  await user.type(screen.getByLabelText('Title'), 'Lego Club')
  await user.click(screen.getByRole('button', { name: 'Add Event' }))
  const pill = await screen.findByText('Lego Club')

  // Double-click the pill -> form switches to edit mode, pre-filled.
  await user.dblClick(pill)
  const title = screen.getByLabelText('Title')
  expect(title).toHaveValue('Lego Club')

  await user.clear(title)
  await user.type(title, 'Lego Masters')
  await user.click(screen.getByRole('button', { name: 'Save Changes' }))

  // Pill updates; old title gone; back to "Add Event".
  expect(await screen.findByText('Lego Masters')).toBeInTheDocument()
  await waitFor(() =>
    expect(screen.queryByText('Lego Club')).not.toBeInTheDocument()
  )
  expect(screen.getByRole('button', { name: 'Add Event' })).toBeInTheDocument()
})

test('renders a multi-day event as a single bar spanning its days', async () => {
  installFakeApi()
  const user = userEvent.setup()
  const { container } = render(<EventCalendar />)

  const start = todayParts().iso
  const end = nextDay(start)

  await user.type(screen.getByLabelText('Title'), 'Beach Trip')
  fireEvent.change(screen.getByLabelText('End'), { target: { value: end } })
  await user.click(screen.getByRole('button', { name: 'Add Event' }))

  await screen.findByText('Beach Trip')
  // Rendered as spanning bar(s): total span is 2 days (one bar normally, or two
  // segments if the range happens to cross a week boundary).
  const bars = [...container.querySelectorAll('[data-testid="event-pill"]')]
  const totalSpan = bars.reduce((n, b) => n + Number(b.dataset.span), 0)
  expect(totalSpan).toBe(2)
  expect(bars.some((b) => b.dataset.start === start)).toBe(true)
})

test('shows a load error when the API is unreachable', async () => {
  global.fetch = jest.fn(() => Promise.reject(new Error('network down')))
  render(<EventCalendar />)
  expect(await screen.findByRole('alert')).toHaveTextContent(/could not load/i)
})
