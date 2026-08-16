const Button = ({ icon, label, onClick, active, disabled }) => (
  <button
    type="button"
    className={`control-btn${active ? ' control-btn--active' : ''}`}
    onClick={onClick}
    disabled={disabled}
  >
    <span className="control-icon" aria-hidden="true">{icon}</span>
    <span>{label}</span>
  </button>
)

export default function Controls({ onFeed, onPlay, onClean, onNap, onReset, sleeping }) {
  return (
    <div className="controls">
      <Button icon="🍖" label="Feed" onClick={onFeed} />
      <Button icon="🎾" label="Play" onClick={onPlay} />
      <Button icon="🧼" label="Clean" onClick={onClean} />
      <Button icon={sleeping ? '⏰' : '😴'} label={sleeping ? 'Wake' : 'Nap'} onClick={onNap} active={sleeping} />
      <Button icon="🔄" label="Reset" onClick={onReset} />
    </div>
  )
}