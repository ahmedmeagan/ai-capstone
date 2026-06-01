import { useState } from 'react'
import { CATEGORIES } from '../lib/categories.js'
import WhoSelect from './WhoSelect.jsx'
import TimeSelect from './TimeSelect.jsx'

const initialFields = (date, event) =>
  event
    ? {
        title: event.title ?? '',
        date: event.date ?? date ?? '',
        endDate: event.endDate ?? '',
        category: event.category ?? 'sports',
        time: event.time ?? '',
        notes: event.notes ?? '',
        who: Array.isArray(event.who) ? event.who : event.who ? [event.who] : [],
      }
    : {
        title: '',
        date: date ?? '',
        endDate: '',
        category: 'sports',
        time: '',
        notes: '',
        who: [],
      }

// Controlled event form. In edit mode (`event` provided) it pre-fills and the
// submit becomes "Save Changes". onSubmit may throw (e.g. a 400); we surface it.
function EventForm({ onSubmit, defaultDate, event, onCancel }) {
  const isEdit = Boolean(event)
  const [fields, setFields] = useState(() => initialFields(defaultDate, event))
  const [error, setError] = useState(null)
  const [busy, setBusy] = useState(false)

  const set = (key) => (e) =>
    setFields((f) => ({ ...f, [key]: e.target.value }))

  const toggleWho = (id) => () =>
    setFields((f) => ({
      ...f,
      who: f.who.includes(id)
        ? f.who.filter((w) => w !== id)
        : [...f.who, id],
    }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError(null)
    const payload = {
      title: fields.title.trim(),
      date: fields.date,
      category: fields.category,
    }
    if (fields.endDate) payload.endDate = fields.endDate
    if (fields.time) payload.time = fields.time
    if (fields.notes.trim()) payload.notes = fields.notes.trim()
    if (fields.who.length) payload.who = fields.who

    setBusy(true)
    try {
      await onSubmit(payload)
      if (!isEdit) setFields(initialFields(defaultDate)) // parent closes edit mode
    } catch {
      setError('Could not save the event. Check the fields and try again.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <form
      className="event-form"
      onSubmit={handleSubmit}
      aria-label={isEdit ? 'Edit event' : 'Add event'}
    >
      <label>
        Title
        <input
          type="text"
          value={fields.title}
          onChange={set('title')}
          required
        />
      </label>

      <label>
        Date
        <input
          type="date"
          value={fields.date}
          onChange={set('date')}
          required
        />
      </label>

      <label>
        End
        <input
          type="date"
          value={fields.endDate}
          min={fields.date || undefined}
          onChange={set('endDate')}
        />
      </label>

      <label>
        Category
        <select value={fields.category} onChange={set('category')}>
          {CATEGORIES.map((c) => (
            <option key={c.value} value={c.value}>
              {c.label}
            </option>
          ))}
        </select>
      </label>

      <div className="event-form__field">
        <span className="event-form__field-label">Who</span>
        <WhoSelect selected={fields.who} onToggle={(id) => toggleWho(id)()} />
      </div>

      <div className="event-form__field">
        <span className="event-form__field-label">Time</span>
        <TimeSelect
          value={fields.time}
          onChange={(t) => setFields((f) => ({ ...f, time: t }))}
        />
      </div>

      <label>
        Notes
        <input type="text" value={fields.notes} onChange={set('notes')} />
      </label>

      {error ? (
        <p className="event-form__error" role="alert">
          {error}
        </p>
      ) : null}

      <button type="submit" disabled={busy}>
        {busy ? 'Saving…' : isEdit ? 'Save Changes' : 'Add Event'}
      </button>

      {isEdit ? (
        <button type="button" className="event-form__cancel" onClick={onCancel}>
          Cancel
        </button>
      ) : null}
    </form>
  )
}

export default EventForm
