import { useMemo, useState } from 'react'
import { Link } from 'react-router'
import DamaGame from '../components/game/DamaGame.jsx'
import { LEVELS } from '../game/ai.js'
import { BLACK, WHITE } from '../game/constants.js'
import '../game/board.css'

function LevelSelect({ level, onChoose }) {
  return (
    <div className="game-shell">
      <div className="side-select level-select">
        <p className="eyebrow">Device VS Device</p>
        <h1>Choose a level</h1>
        <p>Watch two devices play. Gold starts at the top and moves first.</p>
        <div className="level-actions">
          {LEVELS.map((entry) => (
            <button
              key={entry.id}
              type="button"
              className={`level-card${level === entry.id ? ' current' : ''}`}
              onClick={() => onChoose(entry.id)}
            >
              {entry.label}
            </button>
          ))}
        </div>
        <Link to="/" className="side-back">
          Back to home
        </Link>
      </div>
    </div>
  )
}

function SideSelect({ playerColor, onChoose, onCancel }) {
  const subtitle = useMemo(
    () => 'The current game stays. The board turns so the chosen pieces sit at the bottom.',
    [],
  )

  return (
    <div className="side-overlay">
      <div className="side-select">
        <p className="eyebrow">Device VS Device</p>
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
        <button type="button" className="side-back" onClick={onCancel}>
          Back to game
        </button>
      </div>
    </div>
  )
}

function Demo() {
  const [level, setLevel] = useState(null)
  const [playerColor, setPlayerColor] = useState(BLACK)
  const [choosingSide, setChoosingSide] = useState(false)

  function chooseSide(color) {
    setPlayerColor(color)
    setChoosingSide(false)
  }

  if (!level) {
    return <LevelSelect level={level} onChoose={setLevel} />
  }

  return (
    <>
      <DamaGame
        playerColor={playerColor}
        opponentType="demo"
        level={level}
        onChangeSide={() => setChoosingSide(true)}
      />
      {choosingSide ? (
        <SideSelect
          playerColor={playerColor}
          onChoose={chooseSide}
          onCancel={() => setChoosingSide(false)}
        />
      ) : null}
    </>
  )
}

export default Demo
