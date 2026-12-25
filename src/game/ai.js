import { WHITE, colOf, opponent, rowOf } from './constants.js'
import { applyMove, countPieces, getLegalMoves } from './engine.js'

export const LEVELS = [
  { id: 'very-easy', label: 'Very easy', depth: 1, randomness: 1, timeMs: 0 },
  { id: 'easy', label: 'Easy', depth: 2, randomness: 0.28, timeMs: 120 },
  { id: 'medium', label: 'Medium', depth: 3, randomness: 0.08, timeMs: 280 },
  { id: 'hard', label: 'Hard', depth: 5, randomness: 0, timeMs: 550 },
  { id: 'very-hard', label: 'Very hard', depth: 7, randomness: 0, timeMs: 900 },
]

const MAN_VALUE = 100
const KING_VALUE = 175
const WIN_SCORE = 100000

export function getLevel(levelId) {
  return LEVELS.find((level) => level.id === levelId) ?? LEVELS[2]
}

function pieceValue(piece) {
  return piece.king ? KING_VALUE : MAN_VALUE
}

function advancement(piece, index) {
  if (piece.king) return 0
  return piece.color === WHITE ? rowOf(index) : 7 - rowOf(index)
}

function centerBonus(index) {
  const row = rowOf(index)
  const col = colOf(index)
  return 3.5 - Math.abs(3.5 - row) + (3.5 - Math.abs(3.5 - col))
}

export function evaluateBoard(board, color) {
  let score = 0

  for (let index = 0; index < board.length; index += 1) {
    const piece = board[index]
    if (!piece) continue
    const value =
      pieceValue(piece) + advancement(piece, index) * 6 + centerBonus(index) * 2
    score += piece.color === color ? value : -value
  }

  const myMoves = getLegalMoves(board, color).length
  const theirMoves = getLegalMoves(board, opponent(color)).length
  score += (myMoves - theirMoves) * 3

  if (countPieces(board, color) === 0) return -WIN_SCORE
  if (countPieces(board, opponent(color)) === 0) return WIN_SCORE

  return score
}

function terminalScore(game, color, ply) {
  if (game.status === 'draw') return 0
  if (game.status === `${color}-win`) return WIN_SCORE - ply
  if (game.status === `${opponent(color)}-win`) return -WIN_SCORE + ply
  return null
}

function orderMoves(moves) {
  return [...moves].sort((left, right) => {
    if (right.captures !== left.captures) return right.captures - left.captures
    return right.steps.length - left.steps.length
  })
}

function hasCapture(board, color) {
  return getLegalMoves(board, color).some((move) => move.captures > 0)
}

function search(game, depth, alpha, beta, color, ply, deadline, table) {
  const terminal = terminalScore(game, color, ply)
  if (terminal != null) return terminal

  const key = `${game.history[game.history.length - 1]}|${depth}|${game.turn}`
  const cached = table.get(key)
  if (cached != null) return cached

  const maximizing = game.turn === color
  const moves = orderMoves(getLegalMoves(game.board, game.turn))
  const extend = depth <= 0 && hasCapture(game.board, game.turn) && ply < 12

  if ((depth <= 0 && !extend) || Date.now() >= deadline) {
    const score = evaluateBoard(game.board, color)
    table.set(key, score)
    return score
  }

  let best = maximizing ? -Infinity : Infinity

  for (const move of moves) {
    const next = applyMove(game, move)
    const score = search(
      next,
      extend ? 0 : depth - 1,
      alpha,
      beta,
      color,
      ply + 1,
      deadline,
      table,
    )

    if (maximizing) {
      best = Math.max(best, score)
      alpha = Math.max(alpha, best)
    } else {
      best = Math.min(best, score)
      beta = Math.min(beta, best)
    }

    if (beta <= alpha) break
  }

  table.set(key, best)
  return best
}

function pickRandom(moves, rng) {
  return moves[Math.floor(rng() * moves.length)]
}

function searchBestMove(game, level, rng) {
  const moves = orderMoves(getLegalMoves(game.board, game.turn))
  if (moves.length === 1) return moves[0]

  const deadline = Date.now() + Math.max(level.timeMs, 40)
  const table = new Map()
  let bestMove = moves[0]
  let bestScore = -Infinity
  const maxDepth = Math.max(1, level.depth)

  for (let depth = 1; depth <= maxDepth; depth += 1) {
    let depthBest = moves[0]
    let depthScore = -Infinity

    for (const move of moves) {
      if (Date.now() >= deadline && depth > 1) break
      const score = search(
        applyMove(game, move),
        depth - 1,
        -Infinity,
        Infinity,
        game.turn,
        1,
        deadline,
        table,
      )
      if (score > depthScore) {
        depthScore = score
        depthBest = move
      }
    }

    if (Date.now() >= deadline && depth > 1) break
    bestMove = depthBest
    bestScore = depthScore
    if (bestScore >= WIN_SCORE - 20) break
  }

  if (level.randomness > 0 && rng() < level.randomness) {
    return pickRandom(moves, rng)
  }

  return bestMove
}

export function chooseMove(game, levelId, rng = Math.random) {
  if (game.status !== 'playing') return null
  const moves = getLegalMoves(game.board, game.turn)
  if (moves.length === 0) return null

  const level = getLevel(levelId)
  if (level.randomness >= 1) return pickRandom(moves, rng)
  return searchBestMove(game, level, rng)
}

export function shouldAcceptDraw(game, deviceColor) {
  if (game.status !== 'playing') return false
  return evaluateBoard(game.board, deviceColor) <= 40
}
