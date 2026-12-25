/** @vitest-environment jsdom */
import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { BLACK } from '../../game/constants.js'
import { renderWithRouter } from '../../test/render.jsx'
import DamaGame from './DamaGame.jsx'

describe('DamaGame demo', () => {
  it('lets both devices move and ignores board clicks', async () => {
    const user = userEvent.setup()
    renderWithRouter(
      <DamaGame playerColor={BLACK} onChangeSide={vi.fn()} opponentType="demo" level="very-easy" />,
    )

    expect(screen.getByRole('button', { name: 'Pause' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Draw' })).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Square 17' }))
    await user.click(screen.getByRole('button', { name: 'Square 25' }))

    await waitFor(
      () => {
        expect(screen.getByText(/Black is thinking|Black to move|Gold is thinking/)).toBeInTheDocument()
      },
      { timeout: 4000 },
    )

    await waitFor(
      () => {
        expect(screen.getByText(/Gold is thinking|Gold to move/)).toBeInTheDocument()
      },
      { timeout: 6000 },
    )
  }, 12000)

  it('pauses the demo until Resume is pressed', async () => {
    const user = userEvent.setup()
    renderWithRouter(
      <DamaGame playerColor={BLACK} onChangeSide={vi.fn()} opponentType="demo" level="very-easy" />,
    )

    await user.click(screen.getByRole('button', { name: 'Pause' }))
    expect(screen.getByText('Device VS Device paused')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Resume' })).toBeInTheDocument()

    await new Promise((resolve) => {
      window.setTimeout(resolve, 700)
    })
    expect(screen.getByText('Device VS Device paused')).toBeInTheDocument()
    expect(screen.getByText(/Gold 16 · Black 16/)).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Resume' }))
    await waitFor(
      () => {
        expect(screen.queryByText('Device VS Device paused')).not.toBeInTheDocument()
      },
      { timeout: 2000 },
    )
  })
})
