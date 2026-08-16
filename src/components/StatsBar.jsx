const STATS = [
  { key: 'food', icon: '🍖', label: 'Fullness' },
  { key: 'happiness', icon: '😊', label: 'Happy' },
  { key: 'clean', icon: '🧼', label: 'Clean' },
  { key: 'energy', icon: '⚡', label: 'Energy' },
  { key: 'health', icon: '❤️', label: 'Health' },
]

const levelClass = (value) => {
  if (value < 20) return 'low'
  if (value < 50) return 'mid'
  return 'high'
}

export default function StatsBar({ stats }) {
  return (
    <ul className="stats">
      {STATS.map((stat) => {
        const value = Math.round(stats[stat.key])
        return (
          <li key={stat.key} className={`stat ${levelClass(value)}`}>
            <span className="stat-label">
              <span className="stat-icon" aria-hidden="true">{stat.icon}</span>
              <span>{stat.label}</span>
            </span>
            <span className="stat-track">
              <span className="stat-fill" style={{ width: `${value}%` }} />
            </span>
            <span className="stat-value">{value}</span>
          </li>
        )
      })}
    </ul>
  )
}