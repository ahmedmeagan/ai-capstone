import { buildRects, spriteSize, spriteToSvg } from './pixelSprite.js'

const palette = { R: '#f00', G: '#0f0' }

describe('buildRects', () => {
  test('skips spaces and emits one rect per row of color', () => {
    const rects = buildRects(['  RR  '], palette, 1)
    expect(rects).toEqual([{ x: 2, y: 0, width: 2, height: 1, fill: '#f00' }])
  })

  test('merges consecutive same-color pixels into a single rect', () => {
    const rects = buildRects(['RRRR'], palette, 10)
    expect(rects).toHaveLength(1)
    expect(rects[0]).toMatchObject({ x: 0, width: 40, height: 10 })
  })

  test('splits runs when the color changes', () => {
    const rects = buildRects(['RG'], palette, 1)
    expect(rects.map((r) => r.fill)).toEqual(['#f00', '#0f0'])
  })

  test('falls back to magenta for an unmapped character', () => {
    const rects = buildRects(['X'], palette, 1)
    expect(rects[0].fill).toBe('#ff00ff')
  })

  test('scales coordinates by pixel size', () => {
    const [rect] = buildRects([' R'], palette, 8)
    expect(rect).toMatchObject({ x: 8, width: 8, height: 8 })
  })
})

describe('spriteSize', () => {
  test('uses the widest row and row count', () => {
    expect(spriteSize(['R', 'RRR'], 4)).toEqual({ width: 12, height: 8 })
  })
})

describe('spriteToSvg', () => {
  test('produces an svg with crisp edges and rects', () => {
    const svg = spriteToSvg(['R'], palette, 5)
    expect(svg).toContain('shape-rendering="crispEdges"')
    expect(svg).toContain('<rect')
    expect(svg).toContain('fill="#f00"')
  })
})
