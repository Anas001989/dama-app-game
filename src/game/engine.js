import {
  BLACK,
  DIRS,
  KING_DIRS,
  MAN_DIRS,
  OPPOSITE,
  SQUARE_COUNT,
  WHITE,
  colOf,
  inBounds,
  indexOf,
  opponent,
  promotionRow,
  rowOf,
} from './constants.js'

export function cloneBoard(board) {
  return board.map((piece) => (piece ? { ...piece } : null))
}

export function createInitialBoard() {
  const board = Array(SQUARE_COUNT).fill(null)
  let whiteId = 1
  let blackId = 1

  for (let i = 8; i < 24; i += 1) {
    board[i] = { id: `w${whiteId}`, color: WHITE, king: false }
    whiteId += 1
  }

  for (let i = 40; i < 56; i += 1) {
    board[i] = { id: `b${blackId}`, color: BLACK, king: false }
    blackId += 1
  }

  return board
}

export function createGame(playerColor = WHITE) {
  const board = createInitialBoard()
  return {
    board,
    turn: WHITE,
    playerColor,
    history: [positionKey(board, WHITE)],
    captured: { [WHITE]: 0, [BLACK]: 0 },
    status: 'playing',
    winner: null,
    drawReason: null,
    lastMove: null,
  }
}

export function positionKey(board, turn) {
  return `${turn}|${board
    .map((piece) => {
      if (!piece) return '.'
      return `${piece.color[0]}${piece.king ? 'k' : 'm'}`
    })
    .join('')}`
}

export function countPieces(board, color) {
  return board.reduce((total, piece) => total + (piece?.color === color ? 1 : 0), 0)
}

function stepIndex(index, dirName) {
  const { dr, dc } = DIRS[dirName]
  const row = rowOf(index) + dr
  const col = colOf(index) + dc
  if (!inBounds(row, col)) return null
  return indexOf(row, col)
}

function allowedDirs(piece) {
  return piece.king ? KING_DIRS : MAN_DIRS[piece.color]
}

function cloneStateBoard(board) {
  return cloneBoard(board)
}

function applyStepOnBoard(board, step) {
  const next = cloneStateBoard(board)
  const piece = next[step.from]
  next[step.from] = null
  if (step.capture != null) next[step.capture] = null
  next[step.to] = piece
  return next
}

function maybePromote(board, index) {
  const piece = board[index]
  if (!piece || piece.king) return false
  if (rowOf(index) !== promotionRow(piece.color)) return false
  board[index] = { ...piece, king: true }
  return true
}

function findManCaptures(board, from, piece) {
  const captures = []

  for (const dir of allowedDirs(piece)) {
    const capture = stepIndex(from, dir)
    if (capture == null) continue
    const target = board[capture]
    if (!target || target.color === piece.color) continue
    const to = stepIndex(capture, dir)
    if (to == null || board[to]) continue
    captures.push({ from, to, capture, dir })
  }

  return captures
}

function findKingCaptures(board, from, piece, lastDir) {
  const captures = []

  for (const dir of KING_DIRS) {
    if (lastDir && OPPOSITE[lastDir] === dir) continue

    let cursor = stepIndex(from, dir)
    while (cursor != null && !board[cursor]) {
      cursor = stepIndex(cursor, dir)
    }

    if (cursor == null) continue
    const target = board[cursor]
    if (!target || target.color === piece.color) continue

    let land = stepIndex(cursor, dir)
    if (land == null || board[land]) continue

    while (land != null && !board[land]) {
      captures.push({ from, to: land, capture: cursor, dir })
      land = stepIndex(land, dir)
    }
  }

  return captures
}

function findCaptures(board, from, lastDir = null) {
  const piece = board[from]
  if (!piece) return []
  return piece.king
    ? findKingCaptures(board, from, piece, lastDir)
    : findManCaptures(board, from, piece)
}

function collectCaptureSequences(board, from, lastDir = null, steps = []) {
  const captures = findCaptures(board, from, lastDir)
  if (captures.length === 0) {
    return steps.length ? [{ steps, captures: steps.length }] : []
  }

  const sequences = []
  for (const captureStep of captures) {
    const nextBoard = applyStepOnBoard(board, captureStep)
    const continuation = collectCaptureSequences(
      nextBoard,
      captureStep.to,
      captureStep.dir,
      [...steps, captureStep],
    )
    sequences.push(...continuation)
  }
  return sequences
}

function collectQuietMoves(board, from) {
  const piece = board[from]
  if (!piece) return []

  const moves = []
  for (const dir of allowedDirs(piece)) {
    if (piece.king) {
      let to = stepIndex(from, dir)
      while (to != null && !board[to]) {
        moves.push({
          from,
          to,
          steps: [{ from, to, capture: null, dir }],
          captures: 0,
        })
        to = stepIndex(to, dir)
      }
    } else {
      const to = stepIndex(from, dir)
      if (to != null && !board[to]) {
        moves.push({
          from,
          to,
          steps: [{ from, to, capture: null, dir }],
          captures: 0,
        })
      }
    }
  }
  return moves
}

export function getAllCaptureSequences(board, color) {
  const sequences = []
  for (let from = 0; from < SQUARE_COUNT; from += 1) {
    if (board[from]?.color === color) {
      sequences.push(...collectCaptureSequences(board, from))
    }
  }
  return sequences
}

export function getLegalMoves(board, color) {
  const captures = getAllCaptureSequences(board, color)
  if (captures.length > 0) {
    const max = Math.max(...captures.map((sequence) => sequence.captures))
    return captures
      .filter((sequence) => sequence.captures === max)
      .map((sequence) => ({
        ...sequence,
        from: sequence.steps[0].from,
        to: sequence.steps[sequence.steps.length - 1].to,
      }))
  }

  const moves = []
  for (let from = 0; from < SQUARE_COUNT; from += 1) {
    if (board[from]?.color === color) {
      moves.push(...collectQuietMoves(board, from))
    }
  }
  return moves
}

export function getMandatoryPieces(board, color) {
  const moves = getLegalMoves(board, color)
  if (!moves.some((move) => move.captures > 0)) return []
  return [...new Set(moves.map((move) => move.from))]
}

export function getMovesForPiece(board, color, from, pathSteps = []) {
  const legal = getLegalMoves(board, color)
  return legal.filter((move) => {
    if (move.from !== from) return false
    return pathSteps.every(
      (step, index) =>
        move.steps[index] &&
        move.steps[index].from === step.from &&
        move.steps[index].to === step.to,
    )
  })
}

export function getNextSteps(board, color, from, pathSteps = []) {
  const moves = getMovesForPiece(board, color, from, pathSteps)
  const nextIndex = pathSteps.length
  const unique = new Map()

  for (const move of moves) {
    const step = move.steps[nextIndex]
    if (!step) continue
    unique.set(`${step.to}:${step.capture ?? 'q'}`, step)
  }

  return [...unique.values()]
}

function evaluateEnd(board, turn, history) {
  if (getLegalMoves(board, turn).length === 0) {
    return { status: `${opponent(turn)}-win`, winner: opponent(turn), drawReason: null }
  }

  if (countPieces(board, WHITE) === 1 && countPieces(board, BLACK) === 1) {
    return { status: 'draw', winner: null, drawReason: 'one-piece' }
  }

  const key = positionKey(board, turn)
  const repeats = history.filter((entry) => entry === key).length
  if (repeats >= 3) {
    return { status: 'draw', winner: null, drawReason: 'repetition' }
  }

  return { status: 'playing', winner: null, drawReason: null }
}

export function applyMove(game, move) {
  if (game.status !== 'playing') return game

  const legal = getLegalMoves(game.board, game.turn)
  const match = legal.find(
    (candidate) =>
      candidate.from === move.from &&
      candidate.steps.length === move.steps.length &&
      candidate.steps.every(
        (step, index) =>
          step.from === move.steps[index].from && step.to === move.steps[index].to,
      ),
  )

  if (!match) return game

  let board = cloneBoard(game.board)
  let capturedWhite = game.captured[WHITE]
  let capturedBlack = game.captured[BLACK]

  for (const step of match.steps) {
    if (step.capture != null) {
      const taken = board[step.capture]
      if (taken?.color === WHITE) capturedWhite += 1
      if (taken?.color === BLACK) capturedBlack += 1
    }
    board = applyStepOnBoard(board, step)
  }

  const lastTo = match.steps[match.steps.length - 1].to
  maybePromote(board, lastTo)

  const nextTurn = opponent(game.turn)
  const history = [...game.history, positionKey(board, nextTurn)]
  const end = evaluateEnd(board, nextTurn, history)

  return {
    ...game,
    board,
    turn: nextTurn,
    history,
    captured: { [WHITE]: capturedWhite, [BLACK]: capturedBlack },
    lastMove: match,
    ...end,
  }
}

export function agreeDraw(game) {
  if (game.status !== 'playing') return game
  return {
    ...game,
    status: 'draw',
    winner: null,
    drawReason: 'agreement',
  }
}

export function cancelAgreedDraw(game) {
  if (game.status !== 'draw' || game.drawReason !== 'agreement') return game
  return {
    ...game,
    status: 'playing',
    winner: null,
    drawReason: null,
  }
}

export function previewBoardAfterSteps(board, steps) {
  return steps.reduce((current, step) => applyStepOnBoard(current, step), cloneBoard(board))
}
