/** @vitest-environment jsdom */
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { describe, expect, it } from 'vitest'
import App from '../App.jsx'

const PAGES = [
  ['/play-online', 'Play Online'],
  ['/demo', 'Demo'],
  ['/settings', 'Settings'],
  ['/info', 'Info'],
]

describe('Coming soon pages', () => {
  it.each(PAGES)('shows Coming soon and Back to home on %s', async (path, title) => {
    const user = userEvent.setup()
    render(
      <MemoryRouter initialEntries={[path]}>
        <App />
      </MemoryRouter>,
    )

    expect(screen.getByText(title)).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Coming soon..' })).toBeInTheDocument()

    await user.click(screen.getByRole('link', { name: 'Back to home' }))
    expect(screen.getByRole('link', { name: 'Play with device' })).toBeInTheDocument()
  })
})
