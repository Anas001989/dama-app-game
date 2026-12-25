import { Link } from 'react-router'
import '../game/board.css'

function ComingSoon({ title }) {
  return (
    <div className="game-shell">
      <div className="side-select coming-soon">
        <p className="eyebrow">{title}</p>
        <h1>Coming soon..</h1>
        <Link to="/" className="side-back">
          Back to home
        </Link>
      </div>
    </div>
  )
}

export default ComingSoon
