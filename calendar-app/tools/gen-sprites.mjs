// Procedural sprite generator. Composes detailed 32x46 family sprites from
// drawing primitives, renders a preview PNG, and (with `write`) emits
// src/sprites/family.js.  Run:
//   node tools/gen-sprites.mjs            # preview -> /tmp/family-hd.png
//   node tools/gen-sprites.mjs write      # regenerate src/sprites/family.js
import { writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'
import { chromium } from 'playwright'
import { spriteToSvg } from '../src/lib/pixelSprite.js'

// Artwork is authored in a 32x46 "design space"; everything is scaled up by S
// onto a finer grid so curves/circles render with more pixels (less blocky).
const GW = 32
const GH = 46
const S = 2
const W = GW * S
const H = GH * S
const __dirname = dirname(fileURLToPath(import.meta.url))

// ---- drawing primitives ----
// Coordinates below are in DESIGN space (0..32 x 0..46); each primitive scales
// by S onto the real grid. `px` is the only raw setter (already-scaled coords).
const make = () => Array.from({ length: H }, () => Array(W).fill(' '))
const inb = (x, y) => x >= 0 && x < W && y >= 0 && y < H
function px(g, x, y, c) {
  if (inb(Math.round(x), Math.round(y))) g[Math.round(y)][Math.round(x)] = c
}
function rect(g, x, y, w, h, c) {
  for (let yy = 0; yy < h * S; yy++)
    for (let xx = 0; xx < w * S; xx++) px(g, x * S + xx, y * S + yy, c)
}
function dot(g, x, y, c) {
  rect(g, x, y, 1, 1, c) // one design-space pixel = an S x S block
}
function disc(g, cx, cy, r, c) {
  const CX = cx * S
  const CY = cy * S
  const R = r * S
  for (let yy = Math.floor(CY - R); yy <= CY + R; yy++)
    for (let xx = Math.floor(CX - R); xx <= CX + R; xx++) {
      const dx = (xx - CX) / R
      const dy = (yy - CY) / R
      if (dx * dx + dy * dy <= 1.0) px(g, xx, yy, c)
    }
}
function ellipse(g, cx, cy, rx, ry, c) {
  const CX = cx * S
  const CY = cy * S
  const RX = rx * S
  const RY = ry * S
  for (let yy = Math.floor(CY - RY); yy <= CY + RY; yy++)
    for (let xx = Math.floor(CX - RX); xx <= CX + RX; xx++) {
      const dx = (xx - CX) / RX
      const dy = (yy - CY) / RY
      if (dx * dx + dy * dy <= 1.0) px(g, xx, yy, c)
    }
}
function ring(g, cx, cy, r, c, t = 1) {
  const CX = cx * S
  const CY = cy * S
  const R = r * S
  const T = t * S
  for (let yy = Math.floor(CY - R - S); yy <= CY + R + S; yy++)
    for (let xx = Math.floor(CX - R - S); xx <= CX + R + S; xx++) {
      const d = Math.hypot(xx - CX, yy - CY)
      if (d <= R + T / 2 && d >= R - T / 2) px(g, xx, yy, c)
    }
}
function rows(g) {
  // keep every row the full grid width so the data stays rectangular
  return g.map((r) => r.join(''))
}

// ---- shared body skeleton ----
// opts: { P palette chars, skin, sk2, hair, hr2, top, drawHair, drawFace,
//         drawTop, pants, pnt2, shoe, sho2 }
function buildBody(o) {
  const g = make()
  const cx = 16

  // legs + shoes first (behind torso hem)
  rect(g, 11, 36, 4, 8, o.pants)
  rect(g, 17, 36, 4, 8, o.pants)
  rect(g, 14, 36, 1, 8, o.pnt2) // inner seam
  rect(g, 11, 42, 4, 2, o.pnt2) // cuffs
  rect(g, 17, 42, 4, 2, o.pnt2)
  // shoes
  rect(g, 9, 44, 7, 2, o.shoe)
  rect(g, 17, 44, 7, 2, o.shoe)
  rect(g, 9, 45, 7, 1, o.sho2)
  rect(g, 17, 45, 7, 1, o.sho2)

  // torso / clothing (drawn by character)
  o.drawTop(g)

  // head
  o.drawHair && o.drawHair(g, cx) // hair behind face
  // neck
  rect(g, 14, 22, 4, 3, o.skin)
  rect(g, 14, 24, 4, 1, o.sk2)
  disc(g, cx, 14, 9, o.skin) // face
  o.drawFace && o.drawFace(g, cx)
  o.drawHairFront && o.drawHairFront(g, cx)

  return rows(g)
}

// ---- generic facial features ----
function eyes(g, P, { lx = 12, rx = 20, y = 14, brow = true, lashes = false } = {}) {
  if (brow) {
    rect(g, lx - 2, y - 3, 4, 1, P.brow)
    rect(g, rx - 2, y - 3, 4, 1, P.brow)
  }
  // clean round eye: small white with a centered dark pupil (no shine spike)
  disc(g, lx, y, 1.5, P.eyeW)
  disc(g, rx, y, 1.5, P.eyeW)
  disc(g, lx, y, 0.8, P.eye)
  disc(g, rx, y, 0.8, P.eye)
  if (lashes) {
    // small flick at each outer corner
    dot(g, lx - 2, y - 1, P.eye)
    dot(g, lx - 2, y, P.eye)
    dot(g, rx + 1, y - 1, P.eye)
    dot(g, rx + 1, y, P.eye)
  }
}
function grin(g, P, { y = 19, w = 6 } = {}) {
  const x = 16 - Math.floor(w / 2)
  rect(g, x, y, w, 1, P.mouth) // mouth line
  rect(g, x + 1, y + 1, w - 2, 1, P.teeth) // a single row of teeth
  dot(g, x, y, P.mouth)
  dot(g, x + w - 1, y, P.mouth)
}
function smile(g, P, { y = 19, w = 6, color } = {}) {
  const x = 16 - Math.floor(w / 2)
  rect(g, x + 1, y, w - 2, 1, color || P.mouth)
  dot(g, x, y - 1, color || P.mouth)
  dot(g, x + w - 1, y - 1, color || P.mouth)
}
function nose(g, P, { y = 16 } = {}) {
  dot(g, 16, y, P.sk2)
  dot(g, 15, y, P.sk2)
}
// Full, rounded curly hair: a SMOOTH rounded crown (no bumps poking out — those
// read as buns) with subtle interior highlights to suggest curl texture.
function curlyHair(g, c, hi) {
  disc(g, 16, 10, 9, c) // crown mass
  ellipse(g, 16, 8, 9, 4.5, c) // smooth rounded top
  disc(g, 7, 13, 2, c) // temples / sideburns
  disc(g, 25, 13, 2, c)
  if (hi) {
    // a few lighter dots inside the visible crown = curl texture
    for (const [x, y] of [[10, 6], [14, 4], [18, 4], [22, 6], [16, 7]])
      dot(g, x, y, hi)
  }
}

// =================== characters ===================
function khalid() {
  const P = {
    S: '#c4885a', K: '#a66a3f', H: '#1e150d', h: '#33241400', G: '#141414',
    L: '#d2eaff', l: '#ffffff', E: '#20140c', W: '#ffffff', M: '#6e3328',
    T: '#ffffff', V: '#717c45', v: '#525a30', U: '#8a9559', Z: '#dcdcdc',
    B: '#46291d', b: '#321c14', J: '#4166a4', j: '#30497a', s: '#f4f4f4',
    o: '#c4c4c4',
  }
  const palette = {
    S: P.S, K: P.K, H: P.H, h: '#2e2114', G: P.G, L: P.L, l: P.l, E: P.E,
    M: P.M, T: P.T, V: P.V, v: P.v, U: P.U, Z: P.Z, B: P.B, b: P.b, J: P.J,
    j: P.j, s: P.s, o: P.o,
  }
  const pal = { brow: 'H', eye: 'E', eyeW: 'l', mouth: 'M', teeth: 'T', sk2: 'K' }
  const rowsArr = buildBody({
    skin: 'S', sk2: 'K', pants: 'J', pnt2: 'j', shoe: 's', sho2: 'o',
    drawHair(g) {
      curlyHair(g, 'H', 'h')
    },
    drawTop(g) {
      // brown tee base
      rect(g, 9, 24, 14, 13, 'B')
      ellipse(g, 16, 24, 7, 2, 'B')
      // short sleeves + bare forearms
      rect(g, 6, 25, 4, 4, 'B')
      rect(g, 22, 25, 4, 4, 'B')
      rect(g, 6, 29, 3, 5, 'S')
      rect(g, 23, 29, 3, 5, 'S')
      disc(g, 7, 34, 1.6, 'S')
      disc(g, 24, 34, 1.6, 'S')
      // olive puffer vest panels (leave brown center strip)
      rect(g, 9, 24, 5, 13, 'V')
      rect(g, 18, 24, 5, 13, 'V')
       rect(g, 9, 24, 14, 1, 'U') // collar highlight
      // puffer seams
      for (const yy of [27, 30, 33]) {
        rect(g, 9, yy, 5, 1, 'v')
        rect(g, 18, yy, 5, 1, 'v')
      }
      // zipper
      rect(g, 15, 24, 1, 12, 'Z')
      rect(g, 16, 24, 1, 12, 'b')
    },
    drawFace(g, cx) {
      // glasses
      ring(g, 12, 14, 3, 'G', 1.4)
      ring(g, 20, 14, 3, 'G', 1.4)
      disc(g, 12, 14, 2, 'L')
      disc(g, 20, 14, 2, 'L')
      disc(g, 12, 14, 0.8, 'E') // round pupils behind the lenses
      disc(g, 20, 14, 0.8, 'E')
      rect(g, 15, 14, 2, 1, 'G') // bridge
      rect(g, 8, 14, 1, 1, 'G')
      rect(g, 23, 14, 1, 1, 'G')
      rect(g, 9, 10, 4, 1, 'H') // brows
      rect(g, 19, 10, 4, 1, 'H')
      nose(g, pal, { y: 17 })
      grin(g, pal, { y: 19, w: 6 })
    },
  })
  return { id: 'khalid', role: '1UP', label: 'Khalid', palette, rows: rowsArr }
}

function azmi() {
  const palette = {
    S: '#c4885a', K: '#a66a3f', H: '#26190f', h: '#3a2818', E: '#1b1410',
    M: '#6e3328', C: '#71809a', c: '#4c5870', U: '#eef0f2', R: '#9c5a33',
    P: '#ec7a22', p: '#c75d12', q: '#5f8136', Q: '#79a64b', N: '#8aa2c6',
    n: '#6b85aa', D: '#2a2a2a', d: '#1b1b1b', l: '#ffffff',
  }
  const pal = { brow: 'H', eye: 'E', eyeW: 'l', mouth: 'M', teeth: 'U', sk2: 'K' }
  const rowsArr = buildBody({
    skin: 'S', sk2: 'K', pants: 'N', pnt2: 'n', shoe: 'D', sho2: 'd',
    drawHair(g) {
      curlyHair(g, 'H', 'h')
    },
    drawTop(g) {
      rect(g, 9, 24, 14, 13, 'C')
      ellipse(g, 16, 24, 7, 2, 'C')
      rect(g, 6, 25, 4, 6, 'C') // long sleeves
      rect(g, 22, 25, 4, 6, 'C')
      disc(g, 7, 31, 1.8, 'S') // hands cradle pumpkin
      disc(g, 25, 31, 1.8, 'S')
      // collar + stripes
      rect(g, 12, 24, 8, 2, 'U')
      rect(g, 9, 27, 14, 1, 'R')
      rect(g, 14, 24, 1, 5, 'c') // zip
      // pumpkin held in front
      ellipse(g, 16, 33, 6, 4, 'P')
      ellipse(g, 13, 33, 1.4, 3.5, 'p')
      ellipse(g, 19, 33, 1.4, 3.5, 'p')
      rect(g, 15, 28, 2, 2, 'q') // stem
      dot(g, 18, 29, 'Q') // leaf
    },
    drawFace(g) {
      eyes(g, pal, { y: 14 })
      nose(g, pal, { y: 16 })
      smile(g, pal, { y: 19, w: 6 })
    },
  })
  return { id: 'azmi', role: '2UP', label: 'Azmi', palette, rows: rowsArr }
}

function shafil() {
  const palette = {
    S: '#7a4a26', K: '#5f3a1d', H: '#171c28', A: '#ffffff', E: '#120d08',
    B: '#2a1d14', M: '#3a241c', T: '#ffffff', D: '#bcae9a', d: '#9a8e79',
    R: '#fefcf6', G: '#6f7278', g: '#54565c', W: '#2c2c2c', o: '#cfcfcf',
  }
  const pal = { brow: 'H', eye: 'E', eyeW: 'A', mouth: 'M', teeth: 'T', sk2: 'K' }
  const rowsArr = buildBody({
    skin: 'S', sk2: 'K', pants: 'G', pnt2: 'g', shoe: 'W', sho2: 'o',
    drawTop(g) {
      // taupe hoodie
      rect(g, 8, 24, 16, 13, 'D')
      ellipse(g, 16, 24, 8, 2, 'D')
      rect(g, 5, 25, 4, 8, 'D') // sleeves
      rect(g, 23, 25, 4, 8, 'D')
      disc(g, 6, 33, 1.8, 'S')
      disc(g, 25, 33, 1.8, 'S')
      // hood + pocket + drawstrings
      ellipse(g, 16, 24, 6, 2, 'd')
      rect(g, 10, 32, 12, 4, 'd') // pocket
      rect(g, 15, 25, 1, 6, 'R')
      rect(g, 17, 25, 1, 6, 'R')
    },
    drawHair(g) {
      disc(g, 16, 12, 8, 'B') // short hair fade under cap
    },
    drawFace(g) {
      // beard around jaw
      ellipse(g, 16, 18, 8, 6, 'B')
      disc(g, 16, 15, 8, 'S') // face over beard top
      eyes(g, pal, { y: 14, brow: false })
      rect(g, 9, 11, 4, 1, 'H')
      rect(g, 19, 11, 4, 1, 'H')
      nose(g, pal, { y: 16 })
      grin(g, pal, { y: 18, w: 6 })
      // moustache
      rect(g, 13, 17, 6, 1, 'B')
    },
    drawHairFront(g) {
      // LA cap on top
      ellipse(g, 16, 9, 9, 4, 'H')
      rect(g, 7, 9, 18, 2, 'H')
      rect(g, 6, 11, 13, 1, 'H') // brim to the left
      rect(g, 14, 7, 4, 1, 'A') // LA-ish logo
    },
  })
  return { id: 'shafil', role: '3UP', label: 'Shafil', palette, rows: rowsArr }
}

function meagan() {
  const palette = {
    S: '#f0c8a0', K: '#d9aa80', Y: '#eccb6e', y: '#cda94c', E: '#3a2a1a',
    L: '#c96a6a', M: '#b85a5a', T: '#ffffff', P: '#ecbcc8', p: '#d49aa8',
    N: '#a2bbdd', n: '#7f99bd', W: '#f4f4f4', o: '#cfcfcf', l: '#ffffff',
  }
  const pal = { brow: 'y', eye: 'E', eyeW: 'l', mouth: 'M', teeth: 'T', sk2: 'K' }
  const rowsArr = buildBody({
    skin: 'S', sk2: 'K', pants: 'N', pnt2: 'n', shoe: 'W', sho2: 'o',
    drawHair(g) {
      // long blonde hair framing the face, past the shoulders
      ellipse(g, 16, 12, 10, 11, 'Y')
      rect(g, 6, 12, 4, 14, 'Y')
      rect(g, 22, 12, 4, 14, 'Y')
      ellipse(g, 8, 24, 2.4, 4, 'y')
      ellipse(g, 24, 24, 2.4, 4, 'y')
    },
    drawTop(g) {
      // pink turtleneck
      rect(g, 9, 24, 14, 13, 'P')
      ellipse(g, 16, 24, 7, 2, 'P')
      rect(g, 5, 25, 4, 8, 'P')
      rect(g, 23, 25, 4, 8, 'P')
      disc(g, 6, 33, 1.8, 'S')
      disc(g, 25, 33, 1.8, 'S')
      rect(g, 13, 22, 6, 3, 'p') // turtleneck collar
      for (const yy of [28, 31, 34]) rect(g, 9, yy, 14, 1, 'p') // knit lines
    },
    drawFace(g) {
      eyes(g, pal, { y: 14, lashes: true })
      nose(g, pal, { y: 16 })
      smile(g, pal, { y: 19, w: 6, color: 'L' })
      dot(g, 15, 19, 'L')
      dot(g, 18, 19, 'L')
    },
  })
  return { id: 'meagan', role: '4UP', label: 'Meagan', palette, rows: rowsArr }
}

const FAMILY = [khalid(), azmi(), shafil(), meagan()]

// ---- preview render ----
async function preview(out) {
  const cards = FAMILY.map(
    (p) => `<figure>${spriteToSvg(p.rows, p.palette, 8)}
      <figcaption>${p.label}</figcaption></figure>`
  ).join('')
  const html = `<!doctype html><html><head><style>
    body{margin:0;background:#5c94fc;font-family:monospace}
    .wrap{display:flex;gap:30px;padding:30px;align-items:flex-end}
    figure{margin:0;text-align:center}
    figcaption{color:#fff;font-size:18px;margin-top:10px}
    svg{filter:drop-shadow(3px 3px 0 rgba(0,0,0,.35))}
  </style></head><body><div class="wrap">${cards}</div></body></html>`
  const browser = await chromium.launch()
  const page = await browser.newPage()
  await page.setContent(html)
  await (await page.$('.wrap')).screenshot({ path: out })
  await browser.close()
  console.log(`wrote ${out}`)
}

// ---- emit family.js ----
function emit() {
  const block = (c) => {
    const palette = JSON.stringify(c.palette, null, 4).replace(/\n/g, '\n  ')
    const rws = c.rows.map((r) => `    ${JSON.stringify(r)},`).join('\n')
    return `const ${c.id.toUpperCase()} = {\n  label: ${JSON.stringify(
      c.label
    )},\n  palette: ${palette},\n  rows: [\n${rws}\n  ],\n}`
  }
  const consts = FAMILY.map(block).join('\n\n')
  const roster = FAMILY.map(
    (c) => `  { id: '${c.id}', role: '${c.role}', sprite: ${c.id.toUpperCase()} },`
  ).join('\n')
  const out = `// 8-bit family sprites (32x46). GENERATED by tools/gen-sprites.mjs —
// edit the generator, not this file.  ' ' = transparent.

${consts}

export const FAMILY = [
${roster}
]

export const FAMILY_BY_ID = Object.fromEntries(FAMILY.map((p) => [p.id, p]))
export const PERSON_IDS = FAMILY.map((p) => p.id)
`
  const dest = join(__dirname, '..', 'src', 'sprites', 'family.js')
  writeFileSync(dest, out)
  console.log(`wrote ${dest}`)
}

if (process.argv[2] === 'write') emit()
else await preview(process.argv[2] || '/tmp/family-hd.png')
