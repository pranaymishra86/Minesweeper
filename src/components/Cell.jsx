import PropTypes from 'prop-types'

const colors = {
  1: '#1976d2',
  2: '#388e3c',
  3: '#d32f2f',
  4: '#7b1fa2',
  5: '#5d4037',
  6: '#0097a7',
  7: '#455a64',
  8: '#9e9e9e',
}

export default function Cell({ cell, onReveal, onToggleFlag, disabled }) {
  const handleClick = (e) => {
    e.preventDefault()
    if (disabled) return
    onReveal(cell.row, cell.col)
  }

  const handleRightClick = (e) => {
    e.preventDefault()
    if (disabled) return
    onToggleFlag(cell.row, cell.col)
  }

  let content = ''
  let className = 'cell'

  if (cell.revealed) {
    className += ' revealed'
    if (cell.isMine) {
      content = '💣'
      className += ' mine'
    } else if (cell.adjacent > 0) {
      content = cell.adjacent
    }
  } else if (cell.flagged) {
    content = '🚩'
  }

  const style = {}
  if (cell.revealed && !cell.isMine && cell.adjacent > 0) {
    style.color = colors[cell.adjacent] || '#333'
    style.fontWeight = 700
  }

  return (
    <button
      className={className}
      onClick={handleClick}
      onContextMenu={handleRightClick}
      aria-label={`row ${cell.row + 1} col ${cell.col + 1}`}
      disabled={disabled && !cell.revealed}
      style={style}
    >
      {content}
    </button>
  )
}

Cell.propTypes = {
  cell: PropTypes.object.isRequired,
  onReveal: PropTypes.func.isRequired,
  onToggleFlag: PropTypes.func.isRequired,
  disabled: PropTypes.bool,
}
