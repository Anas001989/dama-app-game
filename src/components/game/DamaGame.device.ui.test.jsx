/** @vitest-environment jsdom */
import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { BLACK, WHITE } from '../../game/constants.js'
import { createGame, positionKey } from '../../game/engine.js'
import { renderWithRouter } from '../../test/render.jsx'
import DamaGame from './DamaGame.jsx'

function doubleCaptureGame() {
  const board = Array(64).fill(null)
  board[27] = { id: 'w-jump', color: WHITE, king: false }
  board[35] = { id: 'b-first', color: BLACK, king: false }
  board[51] = { id: 'b-second', color: BLACK, king: false }
  return {
    ...createGame(BLACK),
    board,
    turn: WHITE,
    history: [positionKey(board, WHITE)],
  }
}

describe('DamaGame device opponent', () => {
  it('blocks the player while the device is to move', async () => {
    const user = userEvent.setup()
    renderWithRouter(
      <DamaGame playerColor={BLACK} onChangeSide={vi.fn()} opponentType="device" level="very-easy" />,
    )

    await user.click(screen.getByRole('button', { name: 'Square 41' }))
    expect(screen.queryByRole('button', { name: 'Square 41' })).toBeInTheDocument()
    expect(screen.getByText(/Device is thinking|Gold to move|Black to move/)).toBeInTheDocument()

    await waitFor(
      () => {
        expect(screen.getByText('Black to move')).toBeInTheDocument()
      },
      { timeout: 4000 },
    )
  })

  it('animates each device capture in a multi-eat before finishing the turn', async () => {
    renderWithRouter(
      <DamaGame
        playerColor={BLACK}
        onChangeSide={vi.fn()}
        opponentType="device"
        level="medium"
        initialGame={doubleCaptureGame()}
      />,
    )

    await waitFor(
      () => {
        expect(document.querySelector('.piece.slow')).toBeTruthy()
      },
      { timeout: 4000 },
    )

    const midCaptureBlacks = document.querySelectorAll('.piece.black:not(.fading)')
    expect(midCaptureBlacks.length).toBeGreaterThan(0)
    expect(screen.queryByText('Gold wins')).not.toBeInTheDocument()

    await waitFor(
      () => {
        expect(screen.getAllByText('Gold wins').length).toBeGreaterThan(0)
      },
      { timeout: 6000 },
    )
  }, 15000)
})
