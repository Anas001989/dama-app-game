import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router'
import { chooseMove, getLevel, shouldAcceptDraw } from '../../game/ai.js'
import { BLACK, WHITE, colOf, opponent, rowOf } from '../../game/constants.js'
import {
  agreeDraw,
  applyMove,
  cancelAgreedDraw,
  createGame,
  getLegalMoves,
  getMandatoryPieces,
  getNextSteps,
  previewBoardAfterSteps,
} from '../../game/engine.js'

const STEP_MS = 340
const CAPTURE_MS = 260
const MULTI_STEP_MS = 780
const MULTI_CAPTURE_MS = 560
const MULTI_PAUSE_MS = 320

function wait(ms) {
  return new Promise((resolve) => {
    window.setTimeout(resolve, ms)
  })
}

function viewIndex(index, flipped) {
  return flipped ? 63 - index : index
}

function statusText(game, thinking, paused = false, vsDemo = false) {
  if (game.status === 'white-win') return 'Gold wins'
  if (game.status === 'black-win') return 'Black wins'
  if (game.status === 'draw') {
    if (game.drawReason === 'one-piece') return 'Draw: one piece each'
    if (game.drawReason === 'repetition') return 'Draw: threefold repetition'
    return 'Draw by agreement'
  }
  if (paused) return 'Device VS Device paused'
  if (thinking) {
    if (vsDemo) return game.turn === WHITE ? 'Gold is thinking' : 'Black is thinking'
    return 'Device is thinking'
  }
  return game.turn === WHITE ? 'Gold to move' : 'Black to move'
}

function findCompletedMove(board, turn, from, steps) {
  return getLegalMoves(board, turn).find(
    (move) =>
      move.from === from &&
      move.steps.length === steps.length &&
      move.steps.every((step, index) => step.to === steps[index].to),
  )
}

function DamaGame({
  playerColor,
  onChangeSide,
  opponentType = 'human',
  level = 'medium',
  initialGame = null,
}) {
  const navigate = useNavigate()
  const flipped = playerColor === WHITE
  const [game, setGame] = useState(() => initialGame ?? createGame(playerColor))
  const [selected, setSelected] = useState(null)
  const [pathSteps, setPathSteps] = useState([])
  const [visualBoard, setVisualBoard] = useState(game.board)
  const [fading, setFading] = useState([])
  const [busy, setBusy] = useState(false)
  const [multiCapture, setMultiCapture] = useState(false)
  const [pulse, setPulse] = useState([])
  const [confirmAction, setConfirmAction] = useState(null)
  const [thinking, setThinking] = useState(false)
  const [notice, setNotice] = useState('')
  const [paused, setPaused] = useState(false)
  const gameRef = useRef(game)
  const playSequenceRef = useRef(null)
  const deviceTurnRef = useRef(false)
  const deviceColor = opponent(playerColor)
  const vsDevice = opponentType === 'device'
  const vsDemo = opponentType === 'demo'
  const autoPlay = vsDevice || vsDemo
  const humanTurn = !autoPlay || (vsDevice && game.turn === playerColor)

  useEffect(() => {
    gameRef.current = game
  }, [game])

  const currentBoard = pathSteps.length || fading.length ? visualBoard : game.board
  const activeFrom = pathSteps.length ? pathSteps[pathSteps.length - 1].to : selected
  const nextSteps = useMemo(() => {
    if (game.status !== 'playing' || selected == null) return []
    return getNextSteps(game.board, game.turn, selected, pathSteps)
  }, [game, pathSteps, selected])

  const hintSquares = nextSteps.map((step) => step.to)
  const mandatory = game.status === 'playing' ? getMandatoryPieces(game.board, game.turn) : []

  function pulseMandatory() {
    const ids = mandatory.map((square) => game.board[square]?.id).filter(Boolean)
    setPulse(ids)
    if (mandatory[0] != null) setSelected(mandatory[0])
  }

  async function animateStep(step, steps) {
    const continuation = steps.length > 1
    setMultiCapture(continuation)
    if (continuation) await wait(MULTI_PAUSE_MS)

    if (step.capture != null) {
      const before =
        steps.length === 1
          ? gameRef.current.board
          : previewBoardAfterSteps(gameRef.current.board, steps.slice(0, -1))
      const captured = before[step.capture]
      if (captured) setFading((current) => [...current, { ...captured, at: step.capture }])
    }
    const nextBoard = previewBoardAfterSteps(gameRef.current.board, steps)
    setVisualBoard(nextBoard)
    setPathSteps(steps)
    await wait(continuation ? MULTI_STEP_MS : STEP_MS)
    if (step.capture != null) {
      await wait(continuation ? MULTI_CAPTURE_MS : CAPTURE_MS)
      setFading((current) => current.filter((piece) => piece.at !== step.capture))
    }
  }

  async function finishMove(from, steps) {
    const complete = findCompletedMove(gameRef.current.board, gameRef.current.turn, from, steps)
    if (!complete) return false
    const nextGame = applyMove(gameRef.current, complete)
    setGame(nextGame)
    setVisualBoard(nextGame.board)
    setSelected(null)
    setPathSteps([])
    setPulse([])
    setFading([])
    setMultiCapture(false)
    return true
  }

  async function playFrom(from, startSteps) {
    setBusy(true)
    let steps = startSteps
    await animateStep(steps[steps.length - 1], steps)

    while (!findCompletedMove(gameRef.current.board, gameRef.current.turn, from, steps)) {
      const options = getNextSteps(gameRef.current.board, gameRef.current.turn, from, steps)
      if (options.length !== 1) break
      steps = [...steps, options[0]]
      await animateStep(options[0], steps)
    }

    await finishMove(from, steps)
    setBusy(false)
  }

  async function playSequence(from, sequenceSteps) {
    setBusy(true)
    const steps = []
    for (const step of sequenceSteps) {
      steps.push(step)
      await animateStep(step, steps)
    }
    await finishMove(from, steps)
    setBusy(false)
  }

  async function handleSquareClick(index) {
    if (busy || thinking || game.status !== 'playing' || !humanTurn) return

    const piece = currentBoard[index]

    if (selected != null && hintSquares.includes(index)) {
      const chosen = nextSteps.find((step) => step.to === index)
      await playFrom(selected, [...pathSteps, chosen])
      return
    }

    if (pathSteps.length) {
      pulseMandatory()
      return
    }

    if (piece?.color === game.turn) {
      if (mandatory.length && !mandatory.includes(index)) {
        pulseMandatory()
        return
      }
      setSelected(index)
      setPulse([])
      return
    }

    if (mandatory.length) {
      pulseMandatory()
      return
    }

    setSelected(null)
  }

  function resetGame() {
    const next = createGame(playerColor)
    setGame(next)
    setVisualBoard(next.board)
    setSelected(null)
    setPathSteps([])
    setPulse([])
    setFading([])
    setMultiCapture(false)
    setBusy(false)
    setThinking(false)
    setNotice('')
    setPaused(false)
    setConfirmAction(null)
    deviceTurnRef.current = false
  }

  function confirmPendingAction() {
    if (confirmAction === 'new') {
      resetGame()
      return
    }
    if (confirmAction === 'draw') {
      if (vsDevice && !shouldAcceptDraw(gameRef.current, deviceColor)) {
        setNotice('The device declined the draw.')
        setConfirmAction(null)
        return
      }
      setGame((current) => agreeDraw(current))
      setConfirmAction(null)
      return
    }
    if (confirmAction === 'exit') {
      navigate('/')
    }
  }

  function resumeAfterDrawCancel() {
    setGame((current) => cancelAgreedDraw(current))
  }

  useEffect(() => {
    playSequenceRef.current = playSequence
  })

  useEffect(() => {
    if (!autoPlay || paused || game.status !== 'playing') {
      return undefined
    }
    if (vsDevice && game.turn !== deviceColor) {
      return undefined
    }
    if (deviceTurnRef.current) return undefined

    let cancelled = false
    deviceTurnRef.current = true

    async function playDeviceTurn() {
      setThinking(true)
      setBusy(true)
      await wait(280)
      if (cancelled) {
        setThinking(false)
        setBusy(false)
        deviceTurnRef.current = false
        return
      }

      const move = chooseMove(gameRef.current, level)
      setThinking(false)
      if (!move || cancelled) {
        setBusy(false)
        deviceTurnRef.current = false
        return
      }

      await playSequenceRef.current(move.from, move.steps)
      deviceTurnRef.current = false
    }

    playDeviceTurn()
    return () => {
      cancelled = true
      deviceTurnRef.current = false
    }
  }, [autoPlay, deviceColor, game.status, game.turn, level, paused, vsDevice])

  const renderedPieces = [
    ...currentBoard
      .map((piece, index) => (piece ? { ...piece, at: index } : null))
      .filter(Boolean),
    ...fading.map((piece) => ({ ...piece, fading: true })),
  ]

  return (
    <div className="game-shell">
      <header className="game-hud">
        <div className="hud-status">
          <strong>{statusText(game, thinking, paused, vsDemo)}</strong>
          <span>
            Gold {16 - game.captured[WHITE]} · Black {16 - game.captured[BLACK]}
            {autoPlay ? ` · ${getLevel(level).label}` : ''}
          </span>
          {notice ? <span>{notice}</span> : null}
        </div>
        <div className="hud-actions">
          {vsDemo ? (
            <button type="button" onClick={() => setPaused((current) => !current)}>
              {paused ? 'Resume' : 'Pause'}
            </button>
          ) : (
            <button type="button" onClick={() => setConfirmAction('draw')}>
              Draw
            </button>
          )}
          <button type="button" onClick={() => setConfirmAction('new')}>
            New
          </button>
          <button type="button" onClick={onChangeSide}>
            Side
          </button>
          <button type="button" onClick={() => setConfirmAction('exit')}>
            Exit
          </button>
        </div>
      </header>

      <div className="board-stage">
        <div className="board-frame">
          <div className="dama-board" role="grid" aria-label="Dama board">
            {Array.from({ length: 64 }, (_, visual) => {
              const index = viewIndex(visual, flipped)
              const isHint = hintSquares.includes(index)
              return (
                <button
                  key={visual}
                  type="button"
                  className={`square ${isHint ? 'hint' : ''}`}
                  onClick={() => handleSquareClick(index)}
                  aria-label={`Square ${index + 1}`}
                >
                  {isHint ? <span className="hint-dot" /> : null}
                </button>
              )
            })}

            {renderedPieces.map((piece) => {
              const visual = viewIndex(piece.at, flipped)
              const row = rowOf(visual)
              const col = colOf(visual)
              const isSelected = selected === piece.at || activeFrom === piece.at
              return (
                <div
                  key={`${piece.id}-${piece.fading ? 'fade' : 'live'}-${playerColor}`}
                  className={[
                    'piece',
                    piece.color,
                    piece.king ? 'king' : '',
                    isSelected ? 'selected' : '',
                    pulse.includes(piece.id) ? 'pulse' : '',
                    piece.fading ? 'fading' : '',
                    multiCapture ? 'slow' : '',
                  ].join(' ')}
                  style={{
                    transform: `translate(${col * 100}%, ${row * 100}%)`,
                  }}
                >
                  <span className="piece-core" />
                  {piece.king ? <span className="crown">♔</span> : null}
                </div>
              )
            })}
          </div>
        </div>
      </div>

      {game.status !== 'playing' ? (
        <div className="result-overlay">
          <div className="result-banner">
            <p>{statusText(game)}</p>
            <div className="result-actions">
              {game.drawReason === 'agreement' ? (
                <button type="button" onClick={resumeAfterDrawCancel}>
                  Cancel
                </button>
              ) : null}
              <button type="button" onClick={resetGame}>
                Play again
              </button>
              <button type="button" onClick={() => navigate('/')}>
                Exit
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {confirmAction ? (
        <div className="confirm-overlay">
          <div className="confirm-dialog" role="dialog" aria-modal="true" aria-labelledby="confirm-title">
            <p id="confirm-title">Are you sure?</p>
            <p className="confirm-copy">
              {confirmAction === 'new'
                ? 'This will start a new game.'
                : confirmAction === 'draw'
                  ? vsDevice
                    ? 'This will ask the device to agree a draw.'
                    : 'This will end the game as a draw.'
                  : 'This will leave the current game.'}
            </p>
            <div className="confirm-actions">
              <button type="button" onClick={() => setConfirmAction(null)}>
                Cancel
              </button>
              <button type="button" className="confirm-yes" onClick={confirmPendingAction}>
                {confirmAction === 'new' ? 'New game' : confirmAction === 'draw' ? 'Draw' : 'Exit'}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  )
}

export default DamaGame
