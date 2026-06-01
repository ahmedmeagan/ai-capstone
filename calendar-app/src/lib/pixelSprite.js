// Turn a character-grid pixel map into a small set of rectangles.
// Consecutive same-color pixels in a row are merged into one rect to keep
// the SVG tiny. ' ' (space) is transparent and produces no rect.
//
//   rows:    array of strings, one per pixel row
//   palette: { char: cssColor }
//   pixel:   size of one pixel in user units
export function buildRects(rows, palette, pixel = 1) {
  const rects = []
  rows.forEach((row, y) => {
    let x = 0
    while (x < row.length) {
      const ch = row[x]
      if (ch === ' ') {
        x += 1
        continue
      }
      let run = 1
      while (x + run < row.length && row[x + run] === ch) run += 1
      rects.push({
        x: x * pixel,
        y: y * pixel,
        width: run * pixel,
        height: pixel,
        fill: palette[ch] ?? '#ff00ff', // magenta = undefined palette char
      })
      x += run
    }
  })
  return rects
}

export function spriteSize(rows, pixel = 1) {
  const width = rows.reduce((max, r) => Math.max(max, r.length), 0) * pixel
  const height = rows.length * pixel
  return { width, height }
}

// Build a standalone SVG string (used by tooling / non-React contexts).
export function spriteToSvg(rows, palette, pixel = 1) {
  const { width, height } = spriteSize(rows, pixel)
  const rects = buildRects(rows, palette, pixel)
    .map(
      (r) =>
        `<rect x="${r.x}" y="${r.y}" width="${r.width}" height="${r.height}" fill="${r.fill}"/>`
    )
    .join('')
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" shape-rendering="crispEdges">${rects}</svg>`
}
