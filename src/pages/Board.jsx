import { useMemo, useState } from 'react'
import { Link } from 'react-router'
import DamaGame from '../components/game/DamaGame.jsx'
import { BLACK, WHITE } from '../game/constants.js'
import '../game/board.css'

function SideSelect({ playerColor, inGame, onChoose, onCancel }) {
  const subtitle = useMemo(() => {
    if (inGame) {
      return 'The current game stays. The board turns so the chosen pieces sit at the bottom.'
    }
    return 'Choose your side. The board turns so your pieces sit at the bottom.'
  }, [inGame])

  return (
    <div className={inGame ? 'side-overlay' : 'game-shell'}>
      <div className="side-select">
        <p className="eyebrow">Two players</p>
        <h1>Choose your side</h1>
        <p>{subtitle}</p>
        <div className="side-actions">
          <button
            type="button"
            className={`side-card gold${playerColor === WHITE ? ' current' : ''}`}
            onClick={() => onChoose(WHITE)}
          >
            <span className="mini-piece gold" />
            Gold
          </button>
          <button
            type="button"
            className={`side-card black${playerColor === BLACK ? ' current' : ''}`}
            onClick={() => onChoose(BLACK)}
          >
            <span className="mini-piece black" />
            Black
          </button>
        </div>
        {inGame ? (
          <button type="button" className="side-back" onClick={onCancel}>
            Back to game
          </button>
        ) : (
          <Link to="/" className="side-back">
            Back to home
          </Link>
        )}
      </div>
    </div>
  )
}

function Board() {
  const [playerColor, setPlayerColor] = useState(null)
  const [choosingSide, setChoosingSide] = useState(false)

  function chooseSide(color) {
    setPlayerColor(color)
    setChoosingSide(false)
  }

  return (
    <>
      {playerColor ? (
        <DamaGame playerColor={playerColor} onChangeSide={() => setChoosingSide(true)} />
      ) : null}
      {!playerColor || choosingSide ? (
        <SideSelect
          playerColor={playerColor}
          inGame={Boolean(playerColor)}
          onChoose={chooseSide}
          onCancel={() => setChoosingSide(false)}
        />
      ) : null}
    </>
  )
}

export default Board
