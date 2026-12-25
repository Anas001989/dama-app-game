import { describe, expect, it } from 'vitest'
import { BLACK, WHITE } from './constants.js'
import { createGame, getLegalMoves } from './engine.js'
import { LEVELS, chooseMove, evaluateBoard, getLevel, shouldAcceptDraw } from './ai.js'

function emptyBoard() {
  return Array(64).fill(null)
}

function place(board, index, color, king = false) {
  board[index] = { id: `${color}-${index}`, color, king }
}

function gameFrom(board, turn = WHITE) {
  return {
    ...createGame(),
    board,
    turn,
    history: [],
  }
}

describe('device AI', () => {
  it('exposes five named difficulty levels', () => {
    expect(LEVELS.map((level) => level.id)).toEqual([
      'very-easy',
      'easy',
      'medium',
      'hard',
      'very-hard',
    ])
    expect(getLevel('missing').id).toBe('medium')
  })

  it('returns a legal move for every level', () => {
    const game = createGame()
    for (const level of LEVELS) {
      const move = chooseMove(game, level.id, () => 0)
      const legal = getLegalMoves(game.board, game.turn)
      expect(legal.some((candidate) => candidate.from === move.from && candidate.to === move.to)).toBe(
        true,
      )
    }
  })

  it('takes an immediate winning capture on medium and harder levels', () => {
    const board = emptyBoard()
    place(board, 27, WHITE)
    place(board, 35, BLACK)
    const game = gameFrom(board, WHITE)

    for (const levelId of ['medium', 'hard', 'very-hard']) {
      const move = chooseMove(game, levelId, () => 0.99)
      expect(move.captures).toBe(1)
      expect(move.to).toBe(43)
    }
  })

  it('scores a material advantage for the side with more pieces', () => {
    const board = emptyBoard()
    place(board, 10, WHITE)
    place(board, 18, WHITE)
    place(board, 50, BLACK)
    expect(evaluateBoard(board, WHITE)).toBeGreaterThan(evaluateBoard(board, BLACK))
  })

  it('accepts a draw only when the device is not clearly ahead', () => {
    const even = createGame()
    expect(shouldAcceptDraw(even, WHITE)).toBe(true)

    const board = emptyBoard()
    place(board, 10, WHITE)
    place(board, 18, WHITE)
    place(board, 50, BLACK)
    expect(shouldAcceptDraw(gameFrom(board), WHITE)).toBe(false)
  })

  it('returns null when the game is already over', () => {
    expect(chooseMove({ ...createGame(), status: 'white-win' }, 'hard')).toBeNull()
  })
})
