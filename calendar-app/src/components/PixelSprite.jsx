import { buildRects, spriteSize } from '../lib/pixelSprite.js'

// Renders a character-grid sprite as a crisp, scalable SVG.
function PixelSprite({ sprite, pixel = 6, className }) {
  const { rows, palette, label } = sprite
  const { width, height } = spriteSize(rows, pixel)
  const rects = buildRects(rows, palette, pixel)

  return (
    <svg
      className={['pixel-sprite', className].filter(Boolean).join(' ')}
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      shapeRendering="crispEdges"
      role="img"
      aria-label={label}
    >
      {rects.map((r, i) => (
        <rect
          key={i}
          x={r.x}
          y={r.y}
          width={r.width}
          height={r.height}
          fill={r.fill}
        />
      ))}
    </svg>
  )
}

export default PixelSprite
