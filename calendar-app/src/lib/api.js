// Thin client for the events API. Uses a relative path so the Vite dev proxy
// (and the same-origin deploy) route it to the Express server.
const BASE = '/api/events'

async function http(url, options) {
  const res = await fetch(url, options)
  if (!res.ok) {
    let detail
    try {
      detail = await res.json()
    } catch {
      detail = null
    }
    const err = new Error(`Request failed: ${res.status}`)
    err.status = res.status
    err.detail = detail
    throw err
  }
  if (res.status === 204) return null
  return res.json()
}

const jsonBody = (data) => ({
  method: undefined,
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(data),
})

export const listEvents = () => http(BASE)

export const createEvent = (data) =>
  http(BASE, { ...jsonBody(data), method: 'POST' })

export const updateEvent = (id, data) =>
  http(`${BASE}/${id}`, { ...jsonBody(data), method: 'PUT' })

export const deleteEvent = (id) => http(`${BASE}/${id}`, { method: 'DELETE' })
