import { describe, it, expect } from 'vitest'
import { makeBoard, neighbors, reveal, toggleFlag, countRevealed } from './minesweeper'

describe('minesweeper core', () => {
  it('board makes correct size', () => {
  const b = makeBoard(5, 7, 5)
  expect(b).toHaveLength(5)
  expect(b[0]).toHaveLength(7)
  })

  it('neighbors returns up to 8 cells', () => {
  const b = makeBoard(3, 3, 0)
  expect(neighbors(b, 1, 1)).toHaveLength(8)
  expect(neighbors(b, 0, 0)).toHaveLength(3)
  })

  it('reveal flood-fills zeros', () => {
  const b = makeBoard(5, 5, 0)
  const res = reveal(b, 2, 2)
  expect(countRevealed(res.board)).toBe(25)
  })

  it('toggleFlag toggles', () => {
  const b = makeBoard(2, 2, 0)
  toggleFlag(b, 0, 0)
  expect(b[0][0].flagged).toBe(true)
  toggleFlag(b, 0, 0)
  expect(b[0][0].flagged).toBe(false)
})
})
