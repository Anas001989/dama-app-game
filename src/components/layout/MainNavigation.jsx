import { Link } from 'react-router'

function MainNavigation() {
  return (
    <header>
      <div>React Meetups</div>
      <ul>
        <li>
          <Link to="/">Home</Link>
        </li>
        <li>
          <Link to="/settings">Settings</Link>
        </li>
        <li>
          <Link to="/board">Board</Link>
        </li>
      </ul>
    </header>
  )
}

export default MainNavigation
