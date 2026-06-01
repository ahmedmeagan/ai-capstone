import { useState } from 'react'

const HOURS = Array.from({ length: 12 }, (_, i) => i + 1)
const MINUTES = Array.from({ length: 12 }, (_, i) => i * 5) // 0,5,...,55

function parse(value) {
  if (!value) return { h: '', m: '', p: 'AM' }
  const [H, M] = value.split(':').map(Number)
  return { h: H % 12 === 0 ? 12 : H % 12, m: M, p: H >= 12 ? 'PM' : 'AM' }
}
function to24(h, m, p) {
  const H = p === 'PM' ? (h % 12) + 12 : h % 12
  return `${String(H).padStart(2, '0')}:${String(m).padStart(2, '0')}`
}

// 12-hour time picker. Emits a 24h "HH:MM" string (or '' when no hour set).
function TimeSelect({ value, onChange }) {
  const init = parse(value)
  const [h, setH] = useState(init.h === '' ? '' : String(init.h))
  const [m, setM] = useState(init.m === '' ? '' : String(init.m))
  const [p, setP] = useState(init.p)

  const emit = (nh, nm, np) =>
    onChange(nh === '' ? '' : to24(Number(nh), nm === '' ? 0 : Number(nm), np))

  return (
    <div className="time-select">
      <select
        aria-label="Hour"
        value={h}
        onChange={(e) => {
          setH(e.target.value)
          emit(e.target.value, m, p)
        }}
      >
        <option value="">--</option>
        {HOURS.map((x) => (
          <option key={x} value={x}>
            {x}
          </option>
        ))}
      </select>
      <span className="time-select__colon">:</span>
      <select
        aria-label="Minute"
        value={m}
        onChange={(e) => {
          setM(e.target.value)
          emit(h, e.target.value, p)
        }}
      >
        <option value="">--</option>
        {MINUTES.map((x) => (
          <option key={x} value={x}>
            {String(x).padStart(2, '0')}
          </option>
        ))}
      </select>
      <select
        aria-label="AM/PM"
        value={p}
        onChange={(e) => {
          setP(e.target.value)
          emit(h, m, e.target.value)
        }}
      >
        <option value="AM">AM</option>
        <option value="PM">PM</option>
      </select>
    </div>
  )
}

export default TimeSelect
