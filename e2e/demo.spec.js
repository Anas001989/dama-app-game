import { expect, test } from '@playwright/test'

async function startVeryEasyDemo(page) {
  await page.goto('/demo')
  await page.getByRole('button', { name: 'Very easy' }).click()
  await expect(page.getByRole('grid', { name: 'Dama board' })).toBeVisible()
}

test('home opens Device VS Device and can return from level select', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('link', { name: 'Device VS Device' }).click()
  await expect(page.getByRole('heading', { name: 'Choose a level' })).toBeVisible()
  await page.getByRole('link', { name: 'Back to home' }).click()
  await expect(page.getByRole('link', { name: 'Two players' })).toBeVisible()
})

test('the demo devices play against each other', async ({ page }) => {
  await startVeryEasyDemo(page)
  await expect(page.getByText('Very easy')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Pause' })).toBeVisible()
  await expect(page.getByText(/Black is thinking|Black to move|Gold is thinking/)).toBeVisible({
    timeout: 8000,
  })
  await expect(page.getByText(/Gold is thinking|Gold to move/)).toBeVisible({ timeout: 8000 })
})

test('pause stops the demo until Resume', async ({ page }) => {
  await startVeryEasyDemo(page)
  await page.getByRole('button', { name: 'Pause' }).click()
  await expect(page.getByText('Device VS Device paused')).toBeVisible()
  await page.waitForTimeout(800)
  await expect(page.getByText('Device VS Device paused')).toBeVisible()
  await page.getByRole('button', { name: 'Resume' }).click()
  await expect(page.getByText('Device VS Device paused')).toHaveCount(0)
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
  test(`demo level dialog and board fit the ${viewport.name} screen`, async ({ page }) => {
    await page.setViewportSize({ width: viewport.width, height: viewport.height })
    await page.goto('/demo')

    await expectFitsViewport(page.locator('.level-select'), page)
    await expectFitsViewport(page.getByRole('button', { name: 'Very hard' }), page)
    await expectFitsViewport(page.getByRole('link', { name: 'Back to home' }), page)

    await page.getByRole('button', { name: 'Very easy' }).click()
    await expectFitsViewport(page.getByRole('grid', { name: 'Dama board' }), page)
    await expectFitsViewport(page.getByRole('button', { name: 'Pause' }), page)
    await expectFitsViewport(page.getByRole('button', { name: 'Exit' }), page)
  })
}
