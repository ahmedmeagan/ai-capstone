// Dev tool: screenshot the running app (expects dev server on :5173).
import { chromium } from 'playwright'

const url = process.argv[2] || 'http://localhost:5173'
const out = process.argv[3] || '/tmp/app.png'

const browser = await chromium.launch()
const page = await browser.newPage({ viewport: { width: 1000, height: 1100 } })
await page.goto(url, { waitUntil: 'networkidle' })
await page.waitForTimeout(800) // let webfonts settle
await page.screenshot({ path: out, fullPage: true })
await browser.close()
console.log(`wrote ${out}`)
