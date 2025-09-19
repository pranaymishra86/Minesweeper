import { useEffect, useMemo, useRef, useState } from 'react'
import Board from './components/Board'
import {
  makeBoard,
  reveal,
  toggleFlag,
  countFlags,
  countRevealed,
  revealAllMines,
} from './game/minesweeper'

const PRESETS = {
  beginner: { rows: 9, cols: 9, mines: 10 },
  intermediate: { rows: 16, cols: 16, mines: 40 },
  expert: { rows: 16, cols: 30, mines: 99 },
}

function App() {
  const [difficulty, setDifficulty] = useState('beginner')
  const config = PRESETS[difficulty]
  const [board, setBoard] = useState(() => makeBoard(config.rows, config.cols, config.mines))
  const [mines] = useState(config.mines)
  const [status, setStatus] = useState('idle') // idle | playing | won | lost
  const [seconds, setSeconds] = useState(0)
  const timerRef = useRef(null)

  useEffect(() => {
    // Reset when difficulty changes
    const { rows, cols, mines } = PRESETS[difficulty]
    setBoard(makeBoard(rows, cols, mines))
    setStatus('idle')
    setSeconds(0)
    setMinesLeft(mines)
  }, [difficulty])

  const [minesLeft, setMinesLeft] = useState(mines)

  useEffect(() => {
    if (status === 'playing') {
      timerRef.current = setInterval(() => setSeconds((s) => s + 1), 1000)
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current)
      timerRef.current = null
    }
  }, [status])

  const unrevealedSafe = useMemo(() => config.rows * config.cols - config.mines, [config])

  const handleReveal = (r, c) => {
    if (status === 'won' || status === 'lost') return
    // Start timer on first reveal
    if (status === 'idle') setStatus('playing')

    // If first click hits a mine, rebuild board with safe-first-click guarantee
    if (countRevealed(board) === 0 && board[r][c].isMine) {
      const fresh = makeBoard(config.rows, config.cols, config.mines, { row: r, col: c })
      setBoard(structuredClone(fresh))
      return handleReveal(r, c)
    }

    const { board: next, exploded } = reveal(structuredClone(board), r, c)
    setBoard(next)

    if (exploded) {
      setStatus('lost')
      setBoard(structuredClone(revealAllMines(next)))
      return
    }

    const shown = countRevealed(next)
    if (shown === unrevealedSafe) {
      setStatus('won')
    }
  }

  const handleToggleFlag = (r, c) => {
    if (status === 'won' || status === 'lost') return
    if (status === 'idle') setStatus('playing')
    const next = structuredClone(board)
    const before = countFlags(next)
    setBoard(toggleFlag(next, r, c))
    const after = countFlags(next)
    setMinesLeft((m) => m - (after - before))
  }

  const reset = () => {
    const { rows, cols, mines } = PRESETS[difficulty]
    setBoard(makeBoard(rows, cols, mines))
    setStatus('idle')
    setSeconds(0)
    setMinesLeft(mines)
  }

  return (
    <div className="app">
      <header className="toolbar">
        <div className="left">
          <label>
            Difficulty:{' '}
            <select
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value)}
            >
              <option value="beginner">Beginner</option>
              <option value="intermediate">Intermediate</option>
              <option value="expert">Expert</option>
            </select>
          </label>
          <button className="reset" onClick={reset}>
            {status === 'lost' ? '😵 Reset' : status === 'won' ? '😎 New' : '🙂 Reset'}
          </button>
        </div>
        <div className="right">
          <div className="counter">⛳ {Math.max(minesLeft, 0)}</div>
          <div className="timer">⏱️ {seconds}s</div>
        </div>
      </header>
      <main>
        <Board
          board={board}
          onReveal={handleReveal}
          onToggleFlag={handleToggleFlag}
          disabled={status === 'won' || status === 'lost'}
        />
        <div className="status" role="status" aria-live="polite">
          {status === 'won' && 'You win!'}
          {status === 'lost' && 'Boom! You lost.'}
        </div>
      </main>
    </div>
  )
}

export default App
