import { Link } from 'react-router'

function Home() {
  return (
    <div className="home">
      <div>
        <Link to="/play-with-device">play with device</Link>
      </div>
      <div>
        <Link to="/play-online">Board</Link>
      </div>
      <div>
        <Link to="/two-players">Board</Link>
      </div>
      <div>
        <Link to="/demo">Board</Link>
      </div>
      <div>
        <Link to="/settings">Board</Link>
      </div>
      <div>
        <Link to="/info">Board</Link>
      </div>
    </div>
  )
}

export default Home
