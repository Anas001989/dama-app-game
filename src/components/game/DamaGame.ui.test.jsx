/** @vitest-environment jsdom */
import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Route, Routes } from 'react-router'
import { describe, expect, it, vi } from 'vitest'
import { BLACK } from '../../game/constants.js'
import { renderWithRouter } from '../../test/render.jsx'
import DamaGame from './DamaGame.jsx'

function renderGame(playerColor = BLACK) {
  const onChangeSide = vi.fn()
  renderWithRouter(
    <Routes>
      <Route path="/" element={<p>Home screen</p>} />
      <Route
        path="/two-players"
        element={<DamaGame playerColor={playerColor} onChangeSide={onChangeSide} />}
      />
    </Routes>,
    { route: '/two-players' },
  )
  return { onChangeSide }
}

async function moveGoldForward(user) {
  await user.click(screen.getByRole('button', { name: 'Square 17' }))
  await user.click(screen.getByRole('button', { name: 'Square 25' }))
  await waitFor(() => {
    expect(screen.getByText('Black to move')).toBeInTheDocument()
  })
}

describe('DamaGame dialogs', () => {
  it('asks before starting a new game and keeps the current position on cancel', async () => {
    const user = userEvent.setup()
    renderGame()
    await moveGoldForward(user)

    await user.click(screen.getByRole('button', { name: 'New' }))
    expect(screen.getByRole('dialog', { name: 'Are you sure?' })).toBeInTheDocument()
    expect(screen.getByText('This will start a new game.')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Cancel' }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(screen.getByText('Black to move')).toBeInTheDocument()
  })

  it('starts a new game after confirming New', async () => {
    const user = userEvent.setup()
    renderGame()
    await moveGoldForward(user)

    await user.click(screen.getByRole('button', { name: 'New' }))
    await user.click(screen.getByRole('button', { name: 'New game' }))

    expect(screen.getByText('Gold to move')).toBeInTheDocument()
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('asks before agreeing a draw and can resume from the result dialog', async () => {
    const user = userEvent.setup()
    renderGame()
    await moveGoldForward(user)

    await user.click(screen.getByRole('button', { name: 'Draw' }))
    expect(screen.getByText('This will end the game as a draw.')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Cancel' }))
    expect(screen.getByText('Black to move')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Draw' }))
    await user.click(within(screen.getByRole('dialog', { name: 'Are you sure?' })).getByRole('button', { name: 'Draw' }))
    expect(screen.getAllByText('Draw by agreement').length).toBeGreaterThan(0)
    expect(screen.getByRole('button', { name: 'Cancel' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Play again' })).toBeInTheDocument()
    expect(within(document.querySelector('.result-banner')).getByRole('button', { name: 'Exit' })).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Cancel' }))
    expect(screen.getByText('Black to move')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Play again' })).not.toBeInTheDocument()
  })

  it('returns home from the result dialog Exit button', async () => {
    const user = userEvent.setup()
    renderGame()
    await moveGoldForward(user)

    await user.click(screen.getByRole('button', { name: 'Draw' }))
    await user.click(within(screen.getByRole('dialog', { name: 'Are you sure?' })).getByRole('button', { name: 'Draw' }))
    await user.click(within(document.querySelector('.result-banner')).getByRole('button', { name: 'Exit' }))

    expect(screen.getByText('Home screen')).toBeInTheDocument()
  })

  it('asks before exiting and returns home only after confirmation', async () => {
    const user = userEvent.setup()
    renderGame()

    await user.click(screen.getByRole('button', { name: 'Exit' }))
    expect(screen.getByText('This will leave the current game.')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Cancel' }))
    expect(screen.getByRole('button', { name: 'Exit' })).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Exit' }))
    await user.click(within(screen.getByRole('dialog', { name: 'Are you sure?' })).getByRole('button', { name: 'Exit' }))
    expect(screen.getByText('Home screen')).toBeInTheDocument()
  })

  it('opens the side chooser from the HUD', async () => {
    const user = userEvent.setup()
    const { onChangeSide } = renderGame()
    await user.click(screen.getByRole('button', { name: 'Side' }))
    expect(onChangeSide).toHaveBeenCalledTimes(1)
  })
})
