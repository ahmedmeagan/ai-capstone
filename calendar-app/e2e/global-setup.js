import { rmSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'

// Start each E2E run from an empty store.
export default function globalSetup() {
  const here = dirname(fileURLToPath(import.meta.url))
  rmSync(join(here, '.events.tmp.json'), { force: true })
}
