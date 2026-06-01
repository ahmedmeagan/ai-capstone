import { render, screen, fireEvent } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import EventForm from './EventForm.jsx'

test('includes endDate for a multi-day event', async () => {
  const user = userEvent.setup()
  const onSubmit = jest.fn().mockResolvedValue(undefined)
  render(<EventForm onSubmit={onSubmit} defaultDate="2026-06-15" />)

  await user.type(screen.getByLabelText('Title'), 'Summer Camp')
  fireEvent.change(screen.getByLabelText('End'), {
    target: { value: '2026-06-18' },
  })
  await user.click(screen.getByRole('button', { name: 'Add Event' }))

  expect(onSubmit).toHaveBeenCalledWith({
    title: 'Summer Camp',
    date: '2026-06-15',
    endDate: '2026-06-18',
    category: 'sports',
  })
})

test('submits a normalized payload and resets', async () => {
  const user = userEvent.setup()
  const onSubmit = jest.fn().mockResolvedValue(undefined)
  render(<EventForm onSubmit={onSubmit} defaultDate="2026-06-15" />)

  await user.type(screen.getByLabelText('Title'), 'Soccer game')
  await user.selectOptions(screen.getByLabelText('Category'), 'sports')
  // 12-hour picker: 5:30 PM -> 17:30
  await user.selectOptions(screen.getByLabelText('Hour'), '5')
  await user.selectOptions(screen.getByLabelText('Minute'), '30')
  await user.selectOptions(screen.getByLabelText('AM/PM'), 'PM')
  await user.click(screen.getByRole('button', { name: 'Add Event' }))

  expect(onSubmit).toHaveBeenCalledWith({
    title: 'Soccer game',
    date: '2026-06-15',
    category: 'sports',
    time: '17:30',
  })
  // Title clears after a successful submit.
  expect(screen.getByLabelText('Title')).toHaveValue('')
})

test('pre-fills fields and saves changes in edit mode', async () => {
  const user = userEvent.setup()
  const onSubmit = jest.fn().mockResolvedValue(undefined)
  const event = {
    id: 'e1',
    title: 'Soccer',
    date: '2026-06-20',
    category: 'sports',
    time: '17:30',
    who: ['khalid'],
  }
  render(<EventForm event={event} onSubmit={onSubmit} onCancel={() => {}} />)

  // Pre-filled from the event.
  expect(screen.getByLabelText('Title')).toHaveValue('Soccer')
  expect(screen.getByLabelText('Hour')).toHaveValue('5')
  expect(screen.getByLabelText('AM/PM')).toHaveValue('PM')

  // Edit the title and save.
  const title = screen.getByLabelText('Title')
  await user.clear(title)
  await user.type(title, 'Soccer Final')
  await user.click(screen.getByRole('button', { name: 'Save Changes' }))

  expect(onSubmit).toHaveBeenCalledWith({
    title: 'Soccer Final',
    date: '2026-06-20',
    category: 'sports',
    time: '17:30',
    who: ['khalid'],
  })
})

test('includes a who array when family members are checked', async () => {
  const user = userEvent.setup()
  const onSubmit = jest.fn().mockResolvedValue(undefined)
  render(<EventForm onSubmit={onSubmit} defaultDate="2026-06-15" />)

  await user.type(screen.getByLabelText('Title'), 'Soccer game')
  await user.click(screen.getByRole('button', { name: 'Who' })) // open dropdown
  await user.click(screen.getByRole('checkbox', { name: 'Khalid' }))
  await user.click(screen.getByRole('checkbox', { name: 'Azmi' }))
  await user.click(screen.getByRole('button', { name: 'Add Event' }))

  expect(onSubmit).toHaveBeenCalledWith({
    title: 'Soccer game',
    date: '2026-06-15',
    category: 'sports',
    who: ['khalid', 'azmi'],
  })
})

test('unchecking a member removes them from the who array', async () => {
  const user = userEvent.setup()
  const onSubmit = jest.fn().mockResolvedValue(undefined)
  render(<EventForm onSubmit={onSubmit} defaultDate="2026-06-15" />)

  await user.type(screen.getByLabelText('Title'), 'Dentist trip')
  await user.click(screen.getByRole('button', { name: 'Who' })) // open dropdown
  await user.click(screen.getByRole('checkbox', { name: 'Khalid' }))
  await user.click(screen.getByRole('checkbox', { name: 'Khalid' })) // toggle off
  await user.click(screen.getByRole('button', { name: 'Add Event' }))

  // who omitted entirely when nobody is selected
  expect(onSubmit).toHaveBeenCalledWith({
    title: 'Dentist trip',
    date: '2026-06-15',
    category: 'sports',
  })
})

test('omits empty optional fields', async () => {
  const user = userEvent.setup()
  const onSubmit = jest.fn().mockResolvedValue(undefined)
  render(<EventForm onSubmit={onSubmit} defaultDate="2026-06-15" />)

  await user.type(screen.getByLabelText('Title'), 'School play')
  await user.click(screen.getByRole('button', { name: 'Add Event' }))

  expect(onSubmit).toHaveBeenCalledWith({
    title: 'School play',
    date: '2026-06-15',
    category: 'sports',
  })
})

test('shows an error when the submit handler rejects', async () => {
  const user = userEvent.setup()
  const onSubmit = jest.fn().mockRejectedValue(new Error('400'))
  render(<EventForm onSubmit={onSubmit} defaultDate="2026-06-15" />)

  await user.type(screen.getByLabelText('Title'), 'Bad event')
  await user.click(screen.getByRole('button', { name: 'Add Event' }))

  expect(await screen.findByRole('alert')).toHaveTextContent(/could not save/i)
})
