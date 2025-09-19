// Core Minesweeper logic and helpers

/**
 * Cell shape:
 * {
 *  row: number,
 *  col: number,
 *  isMine: boolean,
 *  revealed: boolean,
 *  flagged: boolean,
 *  adjacent: number
 * }
 */

export function makeBoard(rows, cols, mines, firstClick) {
  // Create empty grid
  const board = Array.from({ length: rows }, (_, r) =>
    Array.from({ length: cols }, (_, c) => ({
      row: r,
      col: c,
      isMine: false,
      revealed: false,
      flagged: false,
      adjacent: 0,
    }))
  )

  // Decide forbidden cells for the first click safe area (3x3 around first click)
  const forbidden = new Set()
  if (firstClick) {
    const { row, col } = firstClick
    for (let dr = -1; dr <= 1; dr++) {
      for (let dc = -1; dc <= 1; dc++) {
        const rr = row + dr
        const cc = col + dc
        if (rr >= 0 && rr < rows && cc >= 0 && cc < cols) {
          forbidden.add(rr + "," + cc)
        }
      }
    }
  }

  // Place mines randomly avoiding forbidden
  let placed = 0
  while (placed < mines) {
    const r = Math.floor(Math.random() * rows)
    const c = Math.floor(Math.random() * cols)
    if (forbidden.has(r + "," + c)) continue
    if (!board[r][c].isMine) {
      board[r][c].isMine = true
      placed++
    }
  }

  // Compute adjacency counts
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (board[r][c].isMine) continue
      board[r][c].adjacent = neighbors(board, r, c).filter(n => n.isMine).length
    }
  }

  return board
}

export function neighbors(board, r, c) {
  const res = []
  for (let dr = -1; dr <= 1; dr++) {
    for (let dc = -1; dc <= 1; dc++) {
      if (dr === 0 && dc === 0) continue
      const rr = r + dr
      const cc = c + dc
      if (rr >= 0 && rr < board.length && cc >= 0 && cc < board[0].length) {
        res.push(board[rr][cc])
      }
    }
  }
  return res
}

export function reveal(board, r, c) {
  const cell = board[r][c]
  if (cell.revealed || cell.flagged) return { board, exploded: false, revealedCount: 0 }
  cell.revealed = true
  let revealedCount = 1
  if (cell.isMine) {
    return { board, exploded: true, revealedCount }
  }
  if (cell.adjacent === 0) {
    // flood fill
    const stack = neighbors(board, r, c).filter(n => !n.revealed && !n.flagged)
    while (stack.length) {
      const n = stack.pop()
      if (n.revealed || n.flagged) continue
      n.revealed = true
      revealedCount++
      if (!n.isMine && n.adjacent === 0) {
        neighbors(board, n.row, n.col).forEach(nn => {
          if (!nn.revealed && !nn.flagged) stack.push(nn)
        })
      }
    }
  }
  return { board, exploded: false, revealedCount }
}

export function toggleFlag(board, r, c) {
  const cell = board[r][c]
  if (cell.revealed) return board
  cell.flagged = !cell.flagged
  return board
}

export function countFlags(board) {
  let flags = 0
  for (const row of board) {
    for (const cell of row) if (cell.flagged) flags++
  }
  return flags
}

export function countRevealed(board) {
  let shown = 0
  for (const row of board) {
    for (const cell of row) if (cell.revealed) shown++
  }
  return shown
}

export function revealAllMines(board) {
  for (const row of board) {
    for (const cell of row) {
      if (cell.isMine) cell.revealed = true
    }
  }
  return board
}

// Simple scoring based on bombs left and time taken
// Higher bombsLeft and lower seconds yield a higher score.
// A small win bonus is added when the player wins.
export function computeScore({ bombsLeft, seconds, won, totalMines }) {
  const tm = Math.max(1, totalMines || 1)
  const bombsFound = Math.max(0, tm - Math.max(0, bombsLeft))
  const accuracy = bombsFound / tm // 0..1
  const accuracyPoints = accuracy * 10000 // up to 10k
  const winBonus = won ? 5000 : 0
  const timePenalty = seconds * 20
  const score = Math.max(0, Math.round(accuracyPoints + winBonus - timePenalty))
  return score
}
