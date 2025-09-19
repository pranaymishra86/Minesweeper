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
import { computeScore } from './game/minesweeper'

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
  const [playerName, setPlayerName] = useState(() => localStorage.getItem('playerName') || '')
  const [lastScore, setLastScore] = useState(null)
  const [leaderboard, setLeaderboard] = useState([])

  useEffect(() => {
    // Reset when difficulty changes
    const { rows, cols, mines } = PRESETS[difficulty]
    setBoard(makeBoard(rows, cols, mines))
    setStatus('idle')
    setSeconds(0)
  setMinesLeft(PRESETS[difficulty].mines)
    setLastScore(null)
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
  const score = computeScore({ bombsLeft: minesLeft, seconds, won: false, totalMines: PRESETS[difficulty].mines })
      setLastScore(score)
      submitScore(score, 'lost')
      return
    }

    const shown = countRevealed(next)
    if (shown === unrevealedSafe) {
      setStatus('won')
  const score = computeScore({ bombsLeft: minesLeft, seconds, won: true, totalMines: PRESETS[difficulty].mines })
      setLastScore(score)
      submitScore(score, 'won')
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
    setLastScore(null)
  }

  // Persist player name
  useEffect(() => {
    if (playerName) localStorage.setItem('playerName', playerName)
  }, [playerName])

  // Fetch top 5 leaderboard for current difficulty
  useEffect(() => {
    let ignore = false
    ;(async () => {
      try {
        const res = await fetch(`/api/leaderboard?difficulty=${difficulty}`)
        if (!res.ok) throw new Error('failed')
        const data = await res.json()
        if (!ignore) setLeaderboard(data?.top || [])
      } catch {
        // If API not configured, show empty leaderboard gracefully
        if (!ignore) setLeaderboard([])
      }
    })()
    return () => { ignore = true }
  }, [difficulty, status])

  async function submitScore(score, outcome) {
    if (!playerName) return
    try {
      await fetch('/api/leaderboard', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: playerName,
          score,
          seconds,
          bombsLeft: minesLeft,
          outcome,
          difficulty,
          when: new Date().toISOString(),
        })
      })
      // refetch to update list
      const res = await fetch(`/api/leaderboard?difficulty=${difficulty}`)
      if (res.ok) {
        const data = await res.json()
        setLeaderboard(data?.top || [])
      }
    } catch {
      // ignore failures when no backend is configured
    }
  }

  return (
    <div className="app">
      <header className="toolbar">
          <input
            type="text"
            placeholder="Your name"
            value={playerName}
            onChange={(e) => setPlayerName(e.target.value)}
            maxLength={20}
            style={{ padding: '0.4rem 0.6rem' }}
          />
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
        <section className="scoreboard" style={{maxWidth: 480, margin: '1rem auto'}}>
          {lastScore !== null && (
            <div className="last-score" style={{marginBottom: '0.5rem'}}>
              Your score: <strong>{lastScore}</strong>
            </div>
          )}
          <h3 style={{margin: '0.5rem 0'}}>Top 5 — {difficulty}</h3>
          {leaderboard.length === 0 ? (
            <div style={{opacity: 0.8}}>No leaderboard yet.</div>
          ) : (
            <ol>
              {leaderboard.map((entry, idx) => (
                <li key={entry.id || idx}>
                  <strong>{entry.name}</strong> — {entry.score} pts
                  <span style={{opacity: 0.7}}> · {entry.seconds}s · {entry.bombsLeft} bombs</span>
                </li>
              ))}
            </ol>
          )}
          {!playerName && (
            <div style={{opacity: 0.8, marginTop: '0.25rem'}}>Enter your name to submit scores.</div>
          )}
        </section>
        </div>
      </main>
    </div>
  )
}

export default App
