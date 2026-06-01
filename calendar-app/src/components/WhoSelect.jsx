import { useEffect, useRef, useState } from 'react'
import { FAMILY } from '../sprites/family.js'

// A multi-select dropdown: shows a summary, opens a checkbox panel.
function WhoSelect({ selected, onToggle }) {
  const [open, setOpen] = useState(false)
  const ref = useRef(null)

  useEffect(() => {
    function onDocClick(e) {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false)
    }
    document.addEventListener('mousedown', onDocClick)
    return () => document.removeEventListener('mousedown', onDocClick)
  }, [])

  const summary =
    selected.length === 0
      ? 'Everyone'
      : FAMILY.filter((p) => selected.includes(p.id))
          .map((p) => p.sprite.label)
          .join(', ')

  return (
    <div className="who-select" ref={ref}>
      <button
        type="button"
        className="who-select__toggle"
        aria-label="Who"
        aria-haspopup="true"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
      >
        <span className="who-select__summary">{summary}</span>
        <span aria-hidden="true">▾</span>
      </button>

      {open ? (
        <div className="who-select__panel" role="group" aria-label="Who options">
          {FAMILY.map((p) => (
            <label key={p.id} className="who-select__option">
              <input
                type="checkbox"
                checked={selected.includes(p.id)}
                onChange={() => onToggle(p.id)}
              />
              {p.sprite.label}
            </label>
          ))}
        </div>
      ) : null}
    </div>
  )
}

export default WhoSelect
