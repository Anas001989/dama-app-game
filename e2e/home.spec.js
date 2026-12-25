import { expect, test } from '@playwright/test'

const OPTIONS = [
  'Play with device',
  'Two players',
  'Device VS Device',
  'Play Online',
  'Settings',
  'Info',
]

const VIEWPORTS = [
  { name: 'small phone', width: 320, height: 568 },
  { name: 'phone', width: 390, height: 844 },
  { name: 'phone landscape', width: 844, height: 390 },
  { name: 'iPad portrait', width: 768, height: 1024 },
  { name: 'iPad landscape', width: 1024, height: 768 },
  { name: 'desktop', width: 1280, height: 800 },
]

async function expectFitsViewport(locator, page) {
  await expect(locator).toBeVisible()
  const box = await locator.boundingBox()
  const viewport = page.viewportSize()
  expect(box).toBeTruthy()
  expect(box.x).toBeGreaterThanOrEqual(0)
  expect(box.y).toBeGreaterThanOrEqual(0)
  expect(box.x + box.width).toBeLessThanOrEqual(viewport.width + 1)
  expect(box.y + box.height).toBeLessThanOrEqual(viewport.height + 1)
}

test('home shows the planned menu options', async ({ page }) => {
  await page.goto('/')

  await expect(page.locator('.home a')).toHaveText(OPTIONS)

  for (const label of OPTIONS) {
    await expect(page.getByRole('link', { name: label })).toBeVisible()
  }

  await expect(page.getByRole('link', { name: 'Board' })).toHaveCount(0)
  await expect(page.getByRole('link', { name: 'Demo' })).toHaveCount(0)
})

test('home menu opens Play Online', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('link', { name: 'Play Online' }).click()
  await expect(page).toHaveURL(/\/play-online$/)
  await expect(page.getByRole('heading', { name: 'Coming soon..' })).toBeVisible()
})

test('home buttons use the menu colors and hover state', async ({ page }) => {
  await page.goto('/')
  const button = page.getByRole('link', { name: 'Play with device' })

  await expect(button).toHaveCSS('color', 'rgb(244, 231, 197)')
  await expect(button).toHaveCSS('background-color', 'rgba(18, 12, 8, 0.82)')

  await button.hover()
  await expect(button).toHaveCSS('color', 'rgb(255, 246, 222)')
  await expect(button).toHaveCSS('background-color', 'rgba(42, 30, 18, 0.92)')
})

for (const viewport of VIEWPORTS) {
  test(`home menu fits the ${viewport.name} screen`, async ({ page }) => {
    await page.setViewportSize({ width: viewport.width, height: viewport.height })
    await page.goto('/')

    await expectFitsViewport(page.locator('.home'), page)
    for (const label of OPTIONS) {
      await expectFitsViewport(page.getByRole('link', { name: label }), page)
    }
  })
}
