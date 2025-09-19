import PropTypes from 'prop-types'
import Cell from './Cell'

export default function Board({ board, onReveal, onToggleFlag, disabled }) {
  const cols = board[0]?.length || 0
  const gridStyle = {
    display: 'grid',
    gridTemplateColumns: `repeat(${cols}, 32px)`,
    gridAutoRows: '32px',
    gap: '4px',
    justifyContent: 'center',
  }

  return (
    <div className="board" style={gridStyle}>
      {board.flat().map((cell) => (
        <Cell
          key={`${cell.row},${cell.col}`}
          cell={cell}
          onReveal={onReveal}
          onToggleFlag={onToggleFlag}
          disabled={disabled}
        />
      ))}
    </div>
  )
}

Board.propTypes = {
  board: PropTypes.arrayOf(PropTypes.array).isRequired,
  onReveal: PropTypes.func.isRequired,
  onToggleFlag: PropTypes.func.isRequired,
  disabled: PropTypes.bool,
}
