import { test, expect } from '@playwright/test'

function nextDay(iso) {
  const [y, m, d] = iso.split('-').map(Number)
  const dt = new Date(Date.UTC(y, m - 1, d + 1))
  const p = (n) => String(n).padStart(2, '0')
  return `${dt.getUTCFullYear()}-${p(dt.getUTCMonth() + 1)}-${p(dt.getUTCDate())}`
}

test('add an event, persist it across reload, then delete it', async ({
  page,
}) => {
  await page.goto('/')
  await expect(
    page.getByRole('heading', { name: /family calendar/i })
  ).toBeVisible()

  const title = `Pizza Party ${Date.now()}`

  // Fill the form. Date defaults to today, so the pill lands on today's cell.
  await page.getByLabel('Title').fill(title)
  await page.getByLabel('Category').selectOption('party')
  await page.getByRole('button', { name: 'Who' }).click() // open dropdown
  await page.getByRole('checkbox', { name: 'Azmi' }).check()
  await page.getByRole('button', { name: 'Who' }).click() // close dropdown
  await page.getByRole('button', { name: 'Add Event' }).click()

  // It shows up on the calendar...
  await expect(page.getByText(title)).toBeVisible()
  // ...tagged with Azmi's sprite inside that pill.
  const pill = page.getByTestId('event-pill').filter({ hasText: title })
  await expect(pill.getByRole('img', { name: 'Azmi' })).toBeVisible()

  // Reload: it survives because it came back from the API, not local state.
  await page.reload()
  await expect(page.getByText(title)).toBeVisible()

  // Delete it.
  await page.getByRole('button', { name: `Delete ${title}` }).click()
  await expect(page.getByText(title)).toHaveCount(0)

  // And it stays gone after another reload.
  await page.reload()
  await expect(page.getByText(title)).toHaveCount(0)
})

test('adds with a 12-hour time, then edits via double-click', async ({
  page,
}) => {
  await page.goto('/')
  const title = `Practice ${Date.now()}`

  await page.getByLabel('Title').fill(title)
  await page.getByLabel('Hour').selectOption('5')
  await page.getByLabel('Minute').selectOption('30')
  await page.getByLabel('AM/PM').selectOption('PM')
  await page.getByRole('button', { name: 'Add Event' }).click()

  const pill = page.getByTestId('event-pill').filter({ hasText: title })
  await expect(pill).toBeVisible()
  await expect(pill).toContainText('5:30 PM') // 12-hour display, not 17:30

  // Double-click to edit.
  await pill.dblclick()
  await page.getByLabel('Title').fill(`${title} EDITED`)
  await page.getByRole('button', { name: 'Save Changes' }).click()
  await expect(page.getByText(`${title} EDITED`)).toBeVisible()

  // cleanup
  await page
    .getByRole('button', { name: `Delete ${title} EDITED` })
    .click()
})

test('a multi-day event appears on each day it spans', async ({ page }) => {
  await page.goto('/')
  const title = `Camp ${Date.now()}`
  const start = await page.getByLabel('Date').inputValue()
  const end = nextDay(start)

  await page.getByLabel('Title').fill(title)
  await page.getByLabel('End').fill(end)
  await page.getByRole('button', { name: 'Add Event' }).click()

  // Rendered as a spanning bar; total span across segments is 2 days.
  const bars = page.locator('[data-testid="event-pill"]').filter({ hasText: title })
  await expect(bars.first()).toBeVisible()
  const totalSpan = await bars.evaluateAll((els) =>
    els.reduce((n, el) => n + Number(el.dataset.span), 0)
  )
  expect(totalSpan).toBe(2)

  // cleanup (deleting from any segment removes the whole event)
  await page.getByRole('button', { name: `Delete ${title}` }).first().click()
  await expect(page.getByText(title)).toHaveCount(0)
})

test('navigates between months', async ({ page }) => {
  await page.goto('/')
  const title = page.getByRole('heading', { name: /\w+ \d{4}/ })
  const startMonth = await title.textContent()

  await page.getByRole('button', { name: 'Next month' }).click()
  await expect(title).not.toHaveText(startMonth)

  await page.getByRole('button', { name: 'Previous month' }).click()
  await expect(title).toHaveText(startMonth)
})
