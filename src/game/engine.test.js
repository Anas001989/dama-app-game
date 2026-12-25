import { describe, expect, it } from 'vitest'
import { BLACK, WHITE } from './constants.js'
import {
  agreeDraw,
  applyMove,
  cancelAgreedDraw,
  createGame,
  createInitialBoard,
  getLegalMoves,
  getMandatoryPieces,
  getNextSteps,
} from './engine.js'

function emptyBoard() {
  return Array(64).fill(null)
}

function place(board, index, color, king = false) {
  board[index] = { id: `${color}-${index}`, color, king }
}

describe('Turkish Dama engine', () => {
  it('starts with 16 pieces each and white to move', () => {
    const game = createGame()
    expect(game.board.filter((piece) => piece?.color === WHITE)).toHaveLength(16)
    expect(game.board.filter((piece) => piece?.color === BLACK)).toHaveLength(16)
    expect(game.turn).toBe(WHITE)
    expect(getLegalMoves(game.board, WHITE).length).toBeGreaterThan(0)
  })

  it('lets a black man move forward, left, or right, but not backward', () => {
    const board = emptyBoard()
    place(board, 43, BLACK)
    const destinations = getLegalMoves(board, BLACK).map((move) => move.to).sort((a, b) => a - b)
    expect(destinations).toEqual([35, 42, 44])
  })

  it('requires a capture when one is available', () => {
    const board = emptyBoard()
    place(board, 27, WHITE)
    place(board, 35, BLACK)
    const moves = getLegalMoves(board, WHITE)
    expect(moves.every((move) => move.captures === 1)).toBe(true)
    expect(moves[0].steps[0]).toMatchObject({ from: 27, to: 43, capture: 35 })
    expect(getMandatoryPieces(board, WHITE)).toEqual([27])
  })

  it('continues a multi-capture and removes pieces immediately', () => {
    const board = emptyBoard()
    place(board, 27, WHITE)
    place(board, 35, BLACK)
    place(board, 51, BLACK)
    const moves = getLegalMoves(board, WHITE)
    expect(moves).toHaveLength(1)
    expect(moves[0].captures).toBe(2)
    expect(moves[0].steps.map((step) => step.to)).toEqual([43, 59])
  })

  it('forces the longest capture path', () => {
    const board = emptyBoard()
    place(board, 27, WHITE)
    place(board, 35, BLACK)
    place(board, 51, BLACK)
    place(board, 28, BLACK)
    const moves = getLegalMoves(board, WHITE)
    expect(moves.every((move) => move.captures === 2)).toBe(true)
    expect(moves.some((move) => move.steps[0].to === 36)).toBe(false)
  })

  it('promotes a man that reaches the back rank and ends the turn', () => {
    const game = {
      ...createGame(),
      board: emptyBoard(),
      turn: WHITE,
    }
    place(game.board, 50, WHITE)
    const move = getLegalMoves(game.board, WHITE).find((candidate) => candidate.to === 58)
    const next = applyMove(game, move)
    expect(next.board[58]).toMatchObject({ color: WHITE, king: true })
    expect(next.turn).toBe(BLACK)
  })

  it('lets a king fly and capture from a distance', () => {
    const board = emptyBoard()
    place(board, 60, WHITE, true)
    place(board, 52, BLACK)
    place(board, 36, BLACK)
    place(board, 26, BLACK)
    const moves = getLegalMoves(board, WHITE)
    expect(moves[0].captures).toBe(3)
    expect(getNextSteps(board, WHITE, 60).map((step) => step.to)).toContain(44)
  })

  it('does not allow a king to reverse 180 degrees during a multi-capture', () => {
    const board = emptyBoard()
    place(board, 36, WHITE, true)
    place(board, 38, BLACK)
    place(board, 34, BLACK)
    const sequences = getLegalMoves(board, WHITE)
    const reversed = sequences.some(
      (move) => move.steps.length > 1 && move.steps[0].dir === 'e' && move.steps[1].dir === 'w',
    )
    expect(reversed).toBe(false)
  })

  it('awards a win when the opponent has no pieces', () => {
    const game = {
      ...createGame(),
      board: emptyBoard(),
      turn: WHITE,
    }
    place(game.board, 27, WHITE)
    place(game.board, 35, BLACK)
    const move = getLegalMoves(game.board, WHITE)[0]
    const next = applyMove(game, move)
    expect(next.status).toBe('white-win')
  })

  it('treats a blocked player as a loss', () => {
    const game = {
      ...createGame(),
      board: emptyBoard(),
      turn: WHITE,
    }
    place(game.board, 0, BLACK)
    place(game.board, 1, WHITE)
    place(game.board, 2, WHITE)
    place(game.board, 8, WHITE)
    place(game.board, 16, WHITE)
    place(game.board, 40, WHITE)
    const move = getLegalMoves(game.board, WHITE).find(
      (candidate) => candidate.from === 40 && candidate.to === 48,
    )
    const next = applyMove(game, move)
    expect(next.status).toBe('white-win')
  })

  it('draws when each side has one piece left', () => {
    const game = {
      ...createGame(),
      board: emptyBoard(),
      turn: WHITE,
    }
    place(game.board, 20, WHITE)
    place(game.board, 40, BLACK)
    const move = getLegalMoves(game.board, WHITE).find((candidate) => candidate.to === 28)
    const next = applyMove(game, move)
    expect(next.status).toBe('draw')
    expect(next.drawReason).toBe('one-piece')
  })

  it('ends a playing game as a draw by agreement', () => {
    const game = createGame()
    const next = agreeDraw(game)
    expect(next.status).toBe('draw')
    expect(next.drawReason).toBe('agreement')
    expect(next.winner).toBeNull()
    expect(next.board).toBe(game.board)
    expect(next.turn).toBe(game.turn)
  })

  it('leaves a finished game unchanged when a draw is agreed', () => {
    const finished = { ...createGame(), status: 'white-win', winner: WHITE }
    expect(agreeDraw(finished)).toBe(finished)
  })

  it('resumes play after cancelling a draw by agreement', () => {
    const drawn = agreeDraw(createGame())
    const next = cancelAgreedDraw(drawn)
    expect(next.status).toBe('playing')
    expect(next.drawReason).toBeNull()
    expect(next.turn).toBe(WHITE)
    expect(next.board).toBe(drawn.board)
  })

  it('does not resume a draw that was not agreed', () => {
    const onePieceDraw = { ...createGame(), status: 'draw', drawReason: 'one-piece' }
    expect(cancelAgreedDraw(onePieceDraw)).toBe(onePieceDraw)
  })

  it('keeps the initial board layout from the design images', () => {
    const board = createInitialBoard()
    expect(board[0]).toBeNull()
    expect(board[8]?.color).toBe(WHITE)
    expect(board[40]?.color).toBe(BLACK)
    expect(board[63]).toBeNull()
  })
})
