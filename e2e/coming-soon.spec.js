import { expect, test } from '@playwright/test'

const PAGES = [
  { path: '/play-online', title: 'Play Online', homeLabel: 'Play Online' },
  { path: '/demo', title: 'Demo', homeLabel: 'Demo' },
  { path: '/settings', title: 'Settings', homeLabel: 'Settings' },
  { path: '/info', title: 'Info', homeLabel: 'Info' },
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

for (const entry of PAGES) {
  test(`${entry.title} shows Coming soon and returns home`, async ({ page }) => {
    await page.goto('/')
    await page.getByRole('link', { name: entry.homeLabel }).click()
    await expect(page).toHaveURL(new RegExp(`${entry.path}$`))
    await expect(page.getByText(entry.title)).toBeVisible()
    await expect(page.getByRole('heading', { name: 'Coming soon..' })).toBeVisible()
    await page.getByRole('link', { name: 'Back to home' }).click()
    await expect(page.getByRole('link', { name: 'Play with device' })).toBeVisible()
  })
}

for (const viewport of VIEWPORTS) {
  test(`coming soon pages fit the ${viewport.name} screen`, async ({ page }) => {
    await page.setViewportSize({ width: viewport.width, height: viewport.height })

    for (const entry of PAGES) {
      await page.goto(entry.path)
      await expectFitsViewport(page.locator('.coming-soon'), page)
      await expectFitsViewport(page.getByRole('heading', { name: 'Coming soon..' }), page)
      await expectFitsViewport(page.getByRole('link', { name: 'Back to home' }), page)
    }
  })
}
