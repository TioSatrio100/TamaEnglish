import { moodOf, stageOf } from '../game/useTamagotchi'

const STAGE_EMOJI = { egg: '🥚', child: '🐣', teen: '🐤', adult: '🐹' }
const MOOD_EXTRA = {
  sleep: null,
  sick: '💊',
  hungry: '🍖',
  dirty: '💩',
  sad: '😿',
  happy: null,
}

export default function Pet({ stats }) {
  const stage = stageOf(stats)
  const mood = moodOf(stats)
  const face = STAGE_EMOJI[stage]
  const extra = MOOD_EXTRA[mood]

  return (
    <div
      className={`pet pet--${stage} pet--${mood}`}
      role="img"
      aria-label={`A ${stage} tamagotchi feeling ${mood}`}
    >
      <span className="pet-face">{face}</span>
      {extra && <span className="pet-extra">{extra}</span>}
      {mood === 'sleep' && <span className="zzz" aria-hidden="true">Zzz</span>}
    </div>
  )
}