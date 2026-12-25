/** @vitest-environment jsdom */
import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { renderWithRouter } from '../test/render.jsx'
import PlayWithDevice from './PlayWithDevice.jsx'

async function startVeryEasyGold(user) {
  renderWithRouter(<PlayWithDevice />)
  await user.click(screen.getByRole('button', { name: 'Very easy' }))
  await user.click(screen.getByRole('button', { name: 'Gold' }))
  expect(screen.getByRole('grid', { name: 'Dama board' })).toBeInTheDocument()
}

describe('Play with device flow', () => {
  it('asks for a level and a side before showing the board', async () => {
    const user = userEvent.setup()
    renderWithRouter(<PlayWithDevice />)

    expect(screen.getByRole('heading', { name: 'Choose a level' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Very hard' })).toBeInTheDocument()
    expect(screen.queryByRole('grid', { name: 'Dama board' })).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Medium' }))
    expect(screen.getByRole('heading', { name: 'Choose your side' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Change level' })).not.toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Back to home' })).toBeInTheDocument()
  })

  it('lets the device answer after a Gold move', async () => {
    const user = userEvent.setup()
    await startVeryEasyGold(user)

    await user.click(screen.getByRole('button', { name: 'Square 17' }))
    await user.click(screen.getByRole('button', { name: 'Square 25' }))

    await waitFor(
      () => {
        expect(screen.getByText('Gold to move')).toBeInTheDocument()
      },
      { timeout: 4000 },
    )
    expect(screen.getByText(/Very easy/)).toBeInTheDocument()
  })

  it('lets the device open when the player chooses Black', async () => {
    const user = userEvent.setup()
    renderWithRouter(<PlayWithDevice />)
    await user.click(screen.getByRole('button', { name: 'Very easy' }))
    await user.click(screen.getByRole('button', { name: 'Black' }))

    await waitFor(
      () => {
        expect(screen.getByText('Black to move')).toBeInTheDocument()
      },
      { timeout: 4000 },
    )
  })
})
