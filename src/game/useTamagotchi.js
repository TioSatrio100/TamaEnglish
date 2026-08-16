import { useEffect, useReducer } from 'react'

const STORAGE_KEY = 'tamagotchi-save-v1'
const TICK_SECONDS = 3

const clamp = (value, min = 0, max = 100) => Math.min(max, Math.max(min, value))

const DECAY = {
  food: 2 / 3,
  happiness: 0.5,
  clean: 1 / 3,
  energy: 0.4,
}

const HEALTH_LOSS = 0.28
const HEALTH_REGAIN = 0.16
const SLEEP_ENERGY_RESTORE = 1.35

let logId = 0
const logItem = (msg) => ({ id: ++logId, msg, at: Date.now() })
const withLog = (state, msgs) => ({
  ...state,
  log: [...msgs.map(logItem), ...state.log].slice(0, 6),
})

const freshStats = () => ({
  food: 60,
  happiness: 60,
  clean: 80,
  energy: 80,
  health: 100,
  age: 0,
  sleeping: false,
})

const freshState = () => ({
  ...freshStats(),
  log: [logItem('A mysterious egg appeared. Cheep?')],
  lastTick: Date.now(),
})

const applyDecay = (stats, seconds) => {
  const k = stats.sleeping ? 0.5 : 1
  const rest = stats.sleeping ? SLEEP_ENERGY_RESTORE * seconds : -DECAY.energy * seconds

  let health = stats.health
  if (stats.food < 20 || stats.clean < 15 || stats.energy < 12) {
    health -= HEALTH_LOSS * seconds
  } else if (stats.food > 60 && stats.clean > 60 && stats.energy > 40 && stats.health < 100) {
    health += HEALTH_REGAIN * seconds
  }

  return {
    ...stats,
    food: clamp(stats.food - DECAY.food * seconds * k),
    happiness: clamp(
      stats.happiness - DECAY.happiness * seconds * k + (stats.sleeping ? 0.05 * seconds : 0),
    ),
    clean: clamp(stats.clean - DECAY.clean * seconds * k),
    energy: clamp(stats.energy + rest, 0, 100),
    health: clamp(health),
  }
}

const loadFromStorage = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return freshState()
    const saved = JSON.parse(raw)
    const offlineSeconds = Math.max(0, (Date.now() - (saved.lastTick || Date.now())) / 1000)
    const mins = Math.round(offlineSeconds / 60)

    const base = freshStats()
    const stats = {
      food: clamp(Math.min(saved.food ?? base.food, base.food) - DECAY.food * offlineSeconds, 5),
      happiness: clamp(
        Math.min(saved.happiness ?? base.happiness, base.happiness) - DECAY.happiness * offlineSeconds,
        10,
      ),
      clean: clamp(Math.min(saved.clean ?? base.clean, base.clean) - DECAY.clean * offlineSeconds, 5),
      energy: clamp(
        Math.min(saved.energy ?? base.energy, base.energy) - DECAY.energy * offlineSeconds,
        10,
      ),
      health: clamp(saved.health ?? base.health, 1),
      age: clamp(saved.age ?? 0, 0, 1000000) + Math.round(offlineSeconds),
      sleeping: false,
    }

    return withLog({ ...stats, lastTick: Date.now() }, [
      mins > 0 ? `You were away ${mins} min. I missed you!` : 'Welcome back, friend!',
    ])
  } catch {
    return freshState()
  }
}

const reducer = (state, action) => {
  switch (action.type) {
    case 'TICK': {
      const seconds = action.seconds ?? TICK_SECONDS
      const stats = applyDecay(state, seconds)
      const next = { ...stats, age: stats.age + seconds, lastTick: Date.now() }

      const hungry = next.food < 20
      const starving = state.food >= 20 && next.food < 20
      const dirty = next.clean < 15
      const gettingDirty = state.clean >= 15 && next.clean < 15
      const gettingSick = state.health >= 40 && next.health < 40 && next.food < 20

      let msgs = []
      if (next.sleeping && next.energy >= 100) {
        msgs.push('Yawn... I woke up fully rested!')
        next.sleeping = false
      }
      if (starving) msgs.push('I am STARVING! Feed me!')
      if (gettingDirty) msgs.push('Eww, I need a bath!')
      if (gettingSick) msgs.push('I feel sick... I keep making a mess.')
      if (hungry && next.sleeping) msgs.push('zzz... dream of food...')
      if (dirty && next.sleeping) msgs.push('zzz... even my dreams are dirty...')

      return msgs.length ? withLog(next, msgs) : next
    }

    case 'FEED': {
      const next = {
        ...state,
        food: clamp(state.food + 28),
        happiness: clamp(state.happiness + 4),
        energy: clamp(state.energy + 2),
        lastTick: Date.now(),
      }
      return withLog(next, [`Yum! ${Math.floor((next.food - state.food))} food gained.`])
    }

    case 'PLAY': {
      const next = {
        ...state,
        happiness: clamp(state.happiness + 24),
        energy: clamp(state.energy - 14),
        food: clamp(state.food - 5),
        clean: clamp(state.clean - 8),
        lastTick: Date.now(),
      }
      return withLog(next, ['Wheee! That game was so fun!', 'Playing used up energy...'])
    }

    case 'CLEAN': {
      const next = {
        ...state,
        clean: clamp(state.clean + 35),
        happiness: clamp(state.happiness + 2),
        lastTick: Date.now(),
      }
      return withLog(next, ['Squeaky clean! Sparkle sparkle!'])
    }

    case 'NAP': {
      const next = { ...state, sleeping: !state.sleeping, lastTick: Date.now() }
      const msg = next.sleeping ? ['Zzz... goodnight!'] : ['I am awake! Ready to play!']
      return withLog(next, msg)
    }

    case 'RESET':
      return withLog(freshState(), ['A brand new egg appeared. This one loves you!'])

    case 'PRAISE':
      return {
        ...state,
        happiness: clamp(state.happiness + (action.amount ?? 4)),
        energy: clamp(state.energy - 1),
        lastTick: Date.now(),
      }

    default:
      return state
  }
}

export function useTamagotchi() {
  const [state, dispatch] = useReducer(reducer, undefined, loadFromStorage)

  useEffect(() => {
    const timer = setInterval(() => dispatch({ type: 'TICK' }), TICK_SECONDS * 1000)
    return () => clearInterval(timer)
  }, [])

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ ...state, lastTick: Date.now() }),
      )
    } catch {
      // storage unavailable — ignore
    }
  }, [state])

  return {
    state,
    dispatch,
    stats: state,
    feed: () => dispatch({ type: 'FEED' }),
    play: () => dispatch({ type: 'PLAY' }),
    clean: () => dispatch({ type: 'CLEAN' }),
    toggleNap: () => dispatch({ type: 'NAP' }),
    reset: () => dispatch({ type: 'RESET' }),
    log: state.log,
  }
}

export const moodOf = (s) => {
  if (s.sleeping) return 'sleep'
  if (s.health < 40) return 'sick'
  if (s.food < 20) return 'hungry'
  if (s.clean < 15) return 'dirty'
  if (s.happiness < 25) return 'sad'
  return 'happy'
}

export const stageOf = (s) => {
  if (s.age < 30) return 'egg'
  if (s.age < 90) return 'child'
  if (s.age < 180) return 'teen'
  return 'adult'
}

export function formatAge(totalSeconds) {
  const mins = Math.floor(totalSeconds / 60)
  const secs = totalSeconds % 60
  const hours = Math.floor(mins / 60)
  if (hours > 0) return `${hours}h ${mins % 60}m`
  if (mins > 0) return `${mins}m ${secs}s`
  return `${secs}s`
}