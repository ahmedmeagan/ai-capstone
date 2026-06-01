import { render, screen } from '@testing-library/react'
import PixelSprite from './PixelSprite.jsx'
import { FAMILY, FAMILY_BY_ID } from '../sprites/family.js'

const KHALID = FAMILY_BY_ID.khalid.sprite

test('renders an accessible labelled image', () => {
  render(<PixelSprite sprite={KHALID} />)
  expect(screen.getByRole('img', { name: 'Khalid' })).toBeInTheDocument()
})

test('every family sprite is a rectangular grid using only palette colors', () => {
  for (const { sprite } of FAMILY) {
    const width = sprite.rows[0].length
    for (const row of sprite.rows) {
      expect(row).toHaveLength(width) // rectangular
      for (const ch of row) {
        if (ch !== ' ') expect(sprite.palette).toHaveProperty(ch) // no undefined colors
      }
    }
  }
})

test('scales the svg by the pixel size', () => {
  render(<PixelSprite sprite={KHALID} pixel={4} />)
  const svg = screen.getByRole('img', { name: 'Khalid' })
  const expected = String(KHALID.rows[0].length * 4)
  expect(svg).toHaveAttribute('width', expected)
})
