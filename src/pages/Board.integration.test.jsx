/** @vitest-environment jsdom */
import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { renderWithRouter } from '../test/render.jsx'
import Board from './Board.jsx'

async function startGoldGame(user) {
  renderWithRouter(<Board />)
  await user.click(screen.getByRole('button', { name: 'Gold' }))
  expect(screen.getByRole('grid', { name: 'Dama board' })).toBeInTheDocument()
}

describe('Board two-player flow', () => {
  it('asks for a side before showing the board', () => {
    renderWithRouter(<Board />)
    expect(screen.getByRole('heading', { name: 'Choose your side' })).toBeInTheDocument()
    expect(screen.queryByRole('grid', { name: 'Dama board' })).not.toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Back to home' })).toHaveAttribute('href', '/')
  })

  it('keeps the current game when the side is changed', async () => {
    const user = userEvent.setup()
    await startGoldGame(user)

    await user.click(screen.getByRole('button', { name: 'Square 17' }))
    await user.click(screen.getByRole('button', { name: 'Square 25' }))
    await waitFor(() => {
      expect(screen.getByText('Black to move')).toBeInTheDocument()
    })

    await user.click(screen.getByRole('button', { name: 'Side' }))
    expect(screen.getByText('The current game stays. The board turns so the chosen pieces sit at the bottom.')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Black' }))
    expect(screen.getByText('Black to move')).toBeInTheDocument()
    expect(screen.getByRole('grid', { name: 'Dama board' })).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Choose your side' })).not.toBeInTheDocument()
  })

  it('returns to the same game from Back to game', async () => {
    const user = userEvent.setup()
    await startGoldGame(user)

    await user.click(screen.getByRole('button', { name: 'Side' }))
    expect(screen.getByRole('button', { name: 'Back to game' })).toHaveClass('side-back')
    await user.click(screen.getByRole('button', { name: 'Back to game' }))

    expect(screen.getByText('Gold to move')).toBeInTheDocument()
    expect(screen.getByRole('grid', { name: 'Dama board' })).toBeInTheDocument()
  })
})
