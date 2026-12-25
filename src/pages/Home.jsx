import { Link } from 'react-router'

const OPTIONS = [
  { to: '/play-with-device', label: 'Play with device' },
  { to: '/play-online', label: 'Play Online' },
  { to: '/two-players', label: 'Two players' },
  { to: '/demo', label: 'Demo' },
  { to: '/settings', label: 'Settings' },
  { to: '/info', label: 'Info' },
]

function Home() {
  return (
    <nav className="home" aria-label="Main menu">
      {OPTIONS.map((option) => (
        <Link key={option.to} to={option.to}>
          {option.label}
        </Link>
      ))}
    </nav>
  )
}

export default Home
