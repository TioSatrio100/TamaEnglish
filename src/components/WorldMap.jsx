import { FREE_TALK, SCENARIOS } from '../lessons/scenarios'

const DECOR = [
  { icon: '☀️', left: 87, top: 8, size: 34, className: 'sun' },
  { icon: '☁️', left: 14, top: 8, size: 26, className: 'cloud' },
  { icon: '☁️', left: 62, top: 13, size: 20, className: 'cloud-slow' },
  { icon: '🐦', left: 38, top: 6, size: 14 },
  { icon: '🌳', left: 12, top: 80, size: 34 },
  { icon: '🌳', left: 57, top: 90, size: 28 },
  { icon: '🌷', left: 70, top: 92, size: 14 },
  { icon: '🌷', left: 33, top: 22, size: 12 },
  { icon: '🦋', left: 15, top: 52, size: 14 },
  { icon: '🏠', left: 55, top: 92, size: 20 },
]

export default function WorldMap({ onPick, disabled }) {
  const pick = (sc) => () => onPick(sc)

  return (
    <div>
      <h2 className="learn-title">Kelly&apos;s World Map <span role="img" aria-hidden="true">🗺️</span></h2>
      <p className="learn-sub">Tap a place on the map and Kelly will take you there to practice English!</p>

      <div className={`worldmap${disabled ? ' worldmap--locked' : ''}`}>
        <div className="map-decor" aria-hidden="true">
          {DECOR.map((d, i) => (
            <span
              key={i}
              className={`map-deco${d.className ? ` map-deco--${d.className}` : ''}`}
              style={{ left: `${d.left}%`, top: `${d.top}%`, fontSize: d.size }}
            >
              {d.icon}
            </span>
          ))}
        </div>

        {SCENARIOS.map((sc) => (
          <button
            key={sc.id}
            type="button"
            className="map-pin"
            style={{ left: `${sc.mapX}%`, top: `${sc.mapY}%` }}
            onClick={pick(sc)}
            disabled={disabled}
            title={`Visit ${sc.name}`}
          >
            <span className="pin-icon" aria-hidden="true">{sc.icon}</span>
            <span className="pin-label">{sc.name}</span>
          </button>
        ))}

        <button
          type="button"
          className="map-pin map-pin--free"
          style={{ left: `${FREE_TALK.mapX}%`, top: `${FREE_TALK.mapY}%` }}
          onClick={pick(FREE_TALK)}
          disabled={disabled}
          title="Just chat"
        >
          <span className="pin-icon" aria-hidden="true">{FREE_TALK.icon}</span>
          <span className="pin-label">{FREE_TALK.name}</span>
        </button>

        {disabled && (
          <div className="map-lock">
            <span className="map-lock-icon" aria-hidden="true">🔒</span>
            <p>Connect Ollama above to open the map!</p>
          </div>
        )}
      </div>
    </div>
  )
}