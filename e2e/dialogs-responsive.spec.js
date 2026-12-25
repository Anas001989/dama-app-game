import { expect, test } from '@playwright/test'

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

async function expectFullyVisible(locator, page) {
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
  test(`dialogs fit the ${viewport.name} screen`, async ({ page }) => {
    await page.setViewportSize({ width: viewport.width, height: viewport.height })

    await page.goto('/two-players')
    await expectFitsViewport(page.locator('.side-select'), page)
    await expectFullyVisible(page.getByRole('button', { name: 'Gold' }), page)
    await expectFullyVisible(page.getByRole('button', { name: 'Black' }), page)
    await expectFullyVisible(page.getByRole('link', { name: 'Back to home' }), page)

    await page.getByRole('button', { name: 'Gold' }).click()
    await page.getByRole('button', { name: 'New' }).click()
    await expectFitsViewport(page.locator('.confirm-dialog'), page)
    await expectFullyVisible(page.getByRole('button', { name: 'Cancel' }), page)
    await expectFullyVisible(page.getByRole('button', { name: 'New game' }), page)
    await page.getByRole('button', { name: 'Cancel' }).click()

    await page.getByRole('button', { name: 'Draw' }).click()
    await expectFitsViewport(page.locator('.confirm-dialog'), page)
    await page.getByRole('dialog').getByRole('button', { name: 'Draw' }).click()
    await expectFitsViewport(page.locator('.result-banner'), page)
    await expectFullyVisible(page.getByRole('button', { name: 'Cancel' }), page)
    await expectFullyVisible(page.getByRole('button', { name: 'Play again' }), page)
    await expectFullyVisible(page.locator('.result-banner').getByRole('button', { name: 'Exit' }), page)
    await page.getByRole('button', { name: 'Cancel' }).click()

    await page.getByRole('button', { name: 'Side' }).click()
    await expectFitsViewport(page.locator('.side-overlay .side-select'), page)
    await expectFullyVisible(page.getByRole('button', { name: 'Gold' }), page)
    await expectFullyVisible(page.getByRole('button', { name: 'Black' }), page)
    await expectFullyVisible(page.getByRole('button', { name: 'Back to game' }), page)

    const backToGame = page.getByRole('button', { name: 'Back to game' })
    const sideDialog = page.locator('.side-overlay .side-select')
    const buttonBefore = await backToGame.boundingBox()
    const dialogBefore = await sideDialog.boundingBox()
    await backToGame.hover()
    const buttonAfter = await backToGame.boundingBox()
    const dialogAfter = await sideDialog.boundingBox()
    expect(buttonAfter.width).toBeCloseTo(buttonBefore.width, 0)
    expect(buttonAfter.height).toBeCloseTo(buttonBefore.height, 0)
    expect(dialogAfter.height).toBeCloseTo(dialogBefore.height, 0)
  })
}
