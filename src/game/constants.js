export const SIZE = 8
export const SQUARE_COUNT = 64

export const WHITE = 'white'
export const BLACK = 'black'

export const DIRS = {
  n: { dr: -1, dc: 0 },
  s: { dr: 1, dc: 0 },
  w: { dr: 0, dc: -1 },
  e: { dr: 0, dc: 1 },
}

export const OPPOSITE = { n: 's', s: 'n', w: 'e', e: 'w' }

export const MAN_DIRS = {
  [WHITE]: ['s', 'w', 'e'],
  [BLACK]: ['n', 'w', 'e'],
}

export const KING_DIRS = ['n', 's', 'w', 'e']

export function opponent(color) {
  return color === WHITE ? BLACK : WHITE
}

export function rowOf(index) {
  return Math.floor(index / SIZE)
}

export function colOf(index) {
  return index % SIZE
}

export function indexOf(row, col) {
  return row * SIZE + col
}

export function inBounds(row, col) {
  return row >= 0 && row < SIZE && col >= 0 && col < SIZE
}

export function promotionRow(color) {
  return color === WHITE ? SIZE - 1 : 0
}
