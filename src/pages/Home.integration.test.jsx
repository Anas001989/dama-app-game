/** @vitest-environment jsdom */
import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { renderWithRouter } from '../test/render.jsx'
import Home from './Home.jsx'

const OPTIONS = [
  ['Play with device', '/play-with-device'],
  ['Two players', '/two-players'],
  ['Device VS Device', '/demo'],
  ['Play Online', '/play-online'],
  ['Settings', '/settings'],
  ['Info', '/info'],
]

describe('Home page', () => {
  it('shows the planned menu labels and destinations', () => {
    renderWithRouter(<Home />)

    expect(screen.getAllByRole('link').map((link) => link.textContent)).toEqual(
      OPTIONS.map(([label]) => label),
    )

    for (const [label, href] of OPTIONS) {
      expect(screen.getByRole('link', { name: label })).toHaveAttribute('href', href)
    }

    expect(screen.queryByRole('link', { name: 'Board' })).not.toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Demo' })).not.toBeInTheDocument()
  })
})
