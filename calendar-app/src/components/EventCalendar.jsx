import { useEffect, useState } from 'react'
import Calendar from './Calendar.jsx'
import EventForm from './EventForm.jsx'
import PixelSprite from './PixelSprite.jsx'
import { listEvents, createEvent, updateEvent, deleteEvent } from '../lib/api.js'
import { todayParts, to12h } from '../lib/calendar.js'
import { FAMILY_BY_ID } from '../sprites/family.js'

// Top-level data container: loads events, wires the form to the API, and
// projects events onto the calendar grid by date.
function EventCalendar() {
  const [events, setEvents] = useState([])
  const [loadError, setLoadError] = useState(false)
  const [editing, setEditing] = useState(null) // event being edited, or null

  useEffect(() => {
    let active = true
    listEvents()
      .then((data) => active && setEvents(data))
      .catch(() => active && setLoadError(true))
    return () => {
      active = false
    }
  }, [])

  const handleCreate = async (payload) => {
    const created = await createEvent(payload)
    setEvents((prev) => [...prev, created])
  }

  const handleUpdate = async (payload) => {
    const updated = await updateEvent(editing.id, payload)
    setEvents((prev) => prev.map((e) => (e.id === updated.id ? updated : e)))
    setEditing(null)
  }

  const handleDelete = async (id) => {
    await deleteEvent(id)
    setEvents((prev) => prev.filter((e) => e.id !== id))
  }

  // Render one event as a bar spanning its columns within a single week.
  const renderBar = ({ e, startCol, endCol, contLeft, contRight, lane }) => {
    const whoList = (Array.isArray(e.who) ? e.who : e.who ? [e.who] : [])
      .map((id) => FAMILY_BY_ID[id])
      .filter(Boolean)
    const whoNames = whoList.map((p) => p.sprite.label).join(', ')
    const span = endCol - startCol + 1
    const tooltip = [
      e.time ? to12h(e.time) : null,
      e.title,
      e.endDate ? `(${e.date} → ${e.endDate})` : null,
      whoNames ? `(${whoNames})` : null,
      e.notes ? `— ${e.notes}` : null,
    ]
      .filter(Boolean)
      .join(' ')
    const cls = [
      'event-pill',
      'event-bar',
      `event-pill--${e.category}`,
      contLeft ? 'event-bar--cont-left' : '',
      contRight ? 'event-bar--cont-right' : '',
    ]
      .filter(Boolean)
      .join(' ')

    return (
      <div
        key={`${e.id}-${startCol}`}
        className={cls}
        data-testid="event-pill"
        data-start={e.date}
        data-span={span}
        style={{ gridColumn: `${startCol + 1} / span ${span}`, gridRow: lane + 1 }}
        title={`${tooltip} — double-click to edit`}
        onDoubleClick={() => setEditing(e)}
      >
        {whoList.length ? (
          <span className="event-pill__who">
            {whoList.map((p) => (
              <PixelSprite
                key={p.id}
                sprite={p.sprite}
                pixel={1}
                className="event-pill__who-sprite"
              />
            ))}
          </span>
        ) : null}
        <span className="event-pill__label">
          {!contLeft && e.time ? `${to12h(e.time)} ` : ''}
          {e.title}
        </span>
        <button
          type="button"
          className="event-pill__delete"
          aria-label={`Delete ${e.title}`}
          onClick={() => handleDelete(e.id)}
        >
          ×
        </button>
      </div>
    )
  }

  // Build the spanning bars for one week (7 day cells), stacked into lanes so
  // overlapping events don't collide. Multi-day events are clipped to the week.
  const renderWeek = (week) => {
    const weekStart = week[0].iso
    const weekEnd = week[6].iso
    const segs = []
    for (const e of events) {
      const start = e.date
      const end = e.endDate && e.endDate > e.date ? e.endDate : e.date
      if (end < weekStart || start > weekEnd) continue
      const segStart = start < weekStart ? weekStart : start
      const segEnd = end > weekEnd ? weekEnd : end
      const startCol = week.findIndex((c) => c.iso === segStart)
      const endCol = week.findIndex((c) => c.iso === segEnd)
      if (startCol === -1 || endCol === -1) continue
      segs.push({
        e,
        startCol,
        endCol,
        contLeft: start < weekStart,
        contRight: end > weekEnd,
      })
    }
    // greedy lane assignment (sorted by start, longer spans first)
    segs.sort(
      (a, b) =>
        a.startCol - b.startCol ||
        b.endCol - b.startCol - (a.endCol - a.startCol)
    )
    const laneEnds = []
    for (const s of segs) {
      let lane = 0
      while (lane < laneEnds.length && laneEnds[lane] >= s.startCol) lane += 1
      laneEnds[lane] = s.endCol
      s.lane = lane
    }
    return segs.map(renderBar)
  }

  return (
    <div className="event-calendar">
      {loadError ? (
        <p className="event-calendar__error" role="alert">
          Could not load events. Is the API running?
        </p>
      ) : null}
      <EventForm
        key={editing?.id ?? 'new'}
        event={editing}
        onSubmit={editing ? handleUpdate : handleCreate}
        onCancel={editing ? () => setEditing(null) : undefined}
        defaultDate={todayParts().iso}
      />
      <Calendar renderWeek={renderWeek} />
    </div>
  )
}

export default EventCalendar
