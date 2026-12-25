import { expect, test } from '@playwright/test'

async function startGoldGame(page) {
  await page.goto('/two-players')
  await page.getByRole('button', { name: 'Gold' }).click()
  await expect(page.getByRole('grid', { name: 'Dama board' })).toBeVisible()
}

async function moveGoldForward(page) {
  await page.getByRole('button', { name: 'Square 17' }).click()
  await page.getByRole('button', { name: 'Square 25' }).click()
  await expect(page.getByText('Black to move')).toBeVisible()
}

test('side selection can return home from Back to home', async ({ page }) => {
  await page.goto('/two-players')
  await expect(page.getByRole('link', { name: 'Back to home' })).toBeVisible()
  await page.getByRole('link', { name: 'Back to home' }).click()
  await expect(page.getByRole('link', { name: 'Two players' })).toBeVisible()
})

test('two players can cancel or confirm the new dialogs', async ({ page }) => {
  await startGoldGame(page)
  await expect(page.getByRole('link', { name: 'Home' })).toHaveCount(0)
  await moveGoldForward(page)

  await page.getByRole('button', { name: 'New' }).click()
  await expect(page.getByRole('dialog', { name: 'Are you sure?' })).toBeVisible()
  await page.getByRole('button', { name: 'Cancel' }).click()
  await expect(page.getByText('Black to move')).toBeVisible()

  await page.getByRole('button', { name: 'Draw' }).click()
  await page.getByRole('dialog').getByRole('button', { name: 'Draw' }).click()
  await expect(page.getByRole('button', { name: 'Play again' })).toBeVisible()
  await expect(page.locator('.result-banner').getByRole('button', { name: 'Exit' })).toBeVisible()
  await page.getByRole('button', { name: 'Cancel' }).click()
  await expect(page.getByText('Black to move')).toBeVisible()

  await page.getByRole('button', { name: 'Side' }).click()
  await page.getByRole('button', { name: 'Black' }).click()
  await expect(page.getByText('Black to move')).toBeVisible()
  await expect(page.getByRole('grid', { name: 'Dama board' })).toBeVisible()
})

test('confirming New resets the board and Exit returns home', async ({ page }) => {
  await startGoldGame(page)
  await moveGoldForward(page)

  await page.getByRole('button', { name: 'New' }).click()
  await page.getByRole('button', { name: 'New game' }).click()
  await expect(page.getByText('Gold to move')).toBeVisible()

  await page.getByRole('button', { name: 'Exit' }).click()
  await page.getByRole('button', { name: 'Cancel' }).click()
  await expect(page.getByRole('grid', { name: 'Dama board' })).toBeVisible()

  await page.getByRole('button', { name: 'Exit' }).click()
  await page.getByRole('dialog').getByRole('button', { name: 'Exit' }).click()
  await expect(page.getByRole('link', { name: 'Two players' })).toBeVisible()
})

test('result dialog Exit returns home', async ({ page }) => {
  await startGoldGame(page)
  await page.getByRole('button', { name: 'Draw' }).click()
  await page.getByRole('dialog').getByRole('button', { name: 'Draw' }).click()
  await page.locator('.result-banner').getByRole('button', { name: 'Exit' }).click()
  await expect(page.getByRole('link', { name: 'Two players' })).toBeVisible()
})
