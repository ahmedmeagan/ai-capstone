// Dev tool: render the player sprites to a PNG so we can eyeball them.
//   node tools/render-sprites.mjs [outfile]
import { writeFileSync } from 'node:fs'
import { chromium } from 'playwright'
import { spriteToSvg } from '../src/lib/pixelSprite.js'
import { FAMILY } from '../src/sprites/family.js'

const PIXEL = 14
const out = process.argv[2] || '/tmp/sprites.png'

const cards = FAMILY.map(
  ({ sprite }) => `
  <figure>
    ${spriteToSvg(sprite.rows, sprite.palette, PIXEL)}
    <figcaption>${sprite.label}</figcaption>
  </figure>`
).join('')

const html = `<!doctype html><html><head><style>
  body { margin:0; background:#5c94fc; font-family:monospace; }
  .wrap { display:flex; gap:40px; padding:40px; align-items:flex-end; }
  figure { margin:0; text-align:center; }
  figcaption { color:#fff; font-size:20px; margin-top:12px; letter-spacing:2px; }
  svg { filter: drop-shadow(4px 4px 0 rgba(0,0,0,.35)); }
</style></head><body><div class="wrap">${cards}</div></body></html>`

const browser = await chromium.launch()
const page = await browser.newPage()
await page.setContent(html)
const el = await page.$('.wrap')
await el.screenshot({ path: out })
await browser.close()
console.log(`wrote ${out}`)
