import { expect, test } from '@playwright/test'

async function startVeryEasyGold(page) {
  await page.goto('/play-with-device')
  await page.getByRole('button', { name: 'Very easy' }).click()
  await page.getByRole('button', { name: 'Gold' }).click()
  await expect(page.getByRole('grid', { name: 'Dama board' })).toBeVisible()
}

test('home opens Play with device and can return from level select', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('link', { name: 'Play with device' }).click()
  await expect(page.getByRole('heading', { name: 'Choose a level' })).toBeVisible()
  await page.getByRole('link', { name: 'Back to home' }).click()
  await expect(page.getByRole('link', { name: 'Two players' })).toBeVisible()
})

test('the device answers after the player moves', async ({ page }) => {
  await startVeryEasyGold(page)
  await page.getByRole('button', { name: 'Square 17' }).click()
  await page.getByRole('button', { name: 'Square 25' }).click()
  await expect(page.getByText('Gold to move')).toBeVisible({ timeout: 8000 })
  await expect(page.getByText('Very easy')).toBeVisible()
})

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

for (const viewport of VIEWPORTS) {
  test(`level and side dialogs fit the ${viewport.name} screen`, async ({ page }) => {
    await page.setViewportSize({ width: viewport.width, height: viewport.height })
    await page.goto('/play-with-device')

    await expectFitsViewport(page.locator('.level-select'), page)
    await expectFitsViewport(page.getByRole('button', { name: 'Very hard' }), page)
    await expectFitsViewport(page.getByRole('link', { name: 'Back to home' }), page)

    await page.getByRole('button', { name: 'Hard', exact: true }).click()
    await expectFitsViewport(page.locator('.side-select'), page)
    await expect(page.getByRole('button', { name: 'Change level' })).toHaveCount(0)
    await expectFitsViewport(page.getByRole('link', { name: 'Back to home' }), page)
  })
}
