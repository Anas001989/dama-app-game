/** @vitest-environment jsdom */
import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { renderWithRouter } from '../test/render.jsx'
import Demo from './Demo.jsx'

describe('Demo flow', () => {
  it('asks for a level before showing the board', async () => {
    const user = userEvent.setup()
    renderWithRouter(<Demo />)

    expect(screen.getByRole('heading', { name: 'Choose a level' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Back to home' })).toBeInTheDocument()
    expect(screen.queryByRole('grid', { name: 'Dama board' })).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Very easy' }))
    expect(screen.getByRole('grid', { name: 'Dama board' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Pause' })).toBeInTheDocument()
  })

  it('keeps the demo game when the viewing side changes', async () => {
    const user = userEvent.setup()
    renderWithRouter(<Demo />)
    await user.click(screen.getByRole('button', { name: 'Very easy' }))
    await user.click(screen.getByRole('button', { name: 'Pause' }))

    await user.click(screen.getByRole('button', { name: 'Side' }))
    expect(screen.getByRole('heading', { name: 'Choose your side' })).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Gold' }))

    expect(screen.getByRole('grid', { name: 'Dama board' })).toBeInTheDocument()
    expect(screen.getByText('Device VS Device paused')).toBeInTheDocument()
  })

  it('lets both devices play after the demo starts', async () => {
    const user = userEvent.setup()
    renderWithRouter(<Demo />)
    await user.click(screen.getByRole('button', { name: 'Very easy' }))

    await waitFor(
      () => {
        expect(screen.getByText('Black is thinking')).toBeInTheDocument()
      },
      { timeout: 6000 },
    )
    await waitFor(
      () => {
        expect(screen.getByText('Gold is thinking')).toBeInTheDocument()
      },
      { timeout: 6000 },
    )
  }, 12000)
})
