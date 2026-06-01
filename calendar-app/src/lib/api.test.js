import { listEvents, createEvent, updateEvent, deleteEvent } from './api.js'

const res = (status, data) => ({
  ok: status >= 200 && status < 300,
  status,
  json: async () => data,
})

afterEach(() => {
  delete global.fetch
})

test('listEvents GETs the collection', async () => {
  global.fetch = jest.fn(() => Promise.resolve(res(200, [{ id: '1' }])))
  const out = await listEvents()
  expect(global.fetch).toHaveBeenCalledWith('/api/events', undefined)
  expect(out).toEqual([{ id: '1' }])
})

test('createEvent POSTs JSON', async () => {
  const created = { id: '1', title: 'x' }
  global.fetch = jest.fn(() => Promise.resolve(res(201, created)))
  const out = await createEvent({ title: 'x' })
  expect(global.fetch).toHaveBeenCalledWith(
    '/api/events',
    expect.objectContaining({
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: 'x' }),
    })
  )
  expect(out).toEqual(created)
})

test('updateEvent PUTs to the item URL', async () => {
  global.fetch = jest.fn(() => Promise.resolve(res(200, { id: '7' })))
  await updateEvent('7', { title: 'y' })
  expect(global.fetch).toHaveBeenCalledWith(
    '/api/events/7',
    expect.objectContaining({ method: 'PUT' })
  )
})

test('deleteEvent returns null on 204', async () => {
  global.fetch = jest.fn(() => Promise.resolve(res(204, undefined)))
  await expect(deleteEvent('7')).resolves.toBeNull()
  expect(global.fetch).toHaveBeenCalledWith(
    '/api/events/7',
    expect.objectContaining({ method: 'DELETE' })
  )
})

test('throws with status + detail on a non-2xx response', async () => {
  global.fetch = jest.fn(() =>
    Promise.resolve(res(400, { errors: ['title is required'] }))
  )
  await expect(createEvent({})).rejects.toMatchObject({
    status: 400,
    detail: { errors: ['title is required'] },
  })
})
