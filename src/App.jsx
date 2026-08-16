import { useCallback, useEffect, useRef, useState } from 'react'
import { formatAge, moodOf, stageOf, useTamagotchi } from './game/useTamagotchi'
import { useVoice } from './hooks/useVoice'
import { useEnglishChat } from './hooks/useEnglishChat'
import Pet from './components/Pet'
import StatsBar from './components/StatsBar'
import Controls from './components/Controls'
import LearnPanel from './components/LearnPanel'
import './App.css'

const PHRASES = {
  feed: ['Yum yum!', 'So tasty!', 'Nom nom nom!', 'I love food!'],
  play: ['Wheee!', 'Again, again!', 'That was fun!', 'You rock!'],
  clean: ['Sparkling clean!', 'Ahh, much better!', 'Shiny!'],
  nap: ['Zzz... goodnight!', 'Sweet dreams!'],
  wake: ['Morning!', 'I am wide awake!'],
  sick: ['I feel awful...', 'Owie... I need care!'],
  hungry: ["I'm hungry!", 'Feed me please!'],
  dirty: ['Eww, I am dirty!', 'Time for a bath!'],
  sad: ["I'm lonely...", 'Play with me!'],
  wakeUp: ['Yawn. I am awake now!'],
  learn: ['Wow, great English!', 'You are getting so good!', 'What a star student!', 'Wonderful!'],
}

const NEEDY_MOODS = ['sick', 'hungry', 'dirty', 'sad']

const pick = (arr) => arr[Math.floor(Math.random() * arr.length)]

export default function App() {
  const { stats, dispatch, feed, play, clean, toggleNap, reset, log } = useTamagotchi()
  const { supported, listening, speak, toggleListening } = useVoice()
  const [voiceOn, setVoiceOn] = useState(true)
  const [lastCommand, setLastCommand] = useState('')

  const petSay = useCallback(
    (phrases) => {
      if (voiceOn) speak(pick(phrases))
    },
    [speak, voiceOn],
  )

  const onKidTurn = useCallback(() => {
    dispatch({ type: 'PRAISE' })
    petSay(PHRASES.learn)
  }, [dispatch, petSay])

  const chat = useEnglishChat(onKidTurn)

  const mood = moodOf(stats)
  const stage = stageOf(stats)
  const prevMood = useRef(mood)

  useEffect(() => {
    if (mood === prevMood.current) return
    prevMood.current = mood
    if (NEEDY_MOODS.includes(mood)) petSay(PHRASES[mood])
    else if (mood === 'happy') petSay(PHRASES.wakeUp)
  }, [mood, petSay])

  const onFeed = () => { feed(); petSay(PHRASES.feed) }
  const onPlay = () => { play(); petSay(PHRASES.play) }
  const onClean = () => { clean(); petSay(PHRASES.clean) }
  const onNap = () => { toggleNap(); petSay(stats.sleeping ? PHRASES.wake : PHRASES.nap) }
  const onReset = () => reset()

  const handleCommand = useCallback(
    (text) => {
      setLastCommand(text)
      if (/\b(feed|eat|food|hungry)\b/.test(text)) onFeed()
      else if (/\b(play|game|fun)\b/.test(text)) onPlay()
      else if (/\b(clean|wash|bath|shower)\b/.test(text)) onClean()
      else if (/\b(nap|sleep|tired)\b/.test(text)) onNap()
      else if (/\b(reset|restart|new)\b/.test(text)) onReset()
      else if (/\b(hi|hello|hey|good)\b/.test(text)) petSay(["Hello friend!", 'Hi hi!', 'Nice to see you!'])
      else petSay(["Hmm? Say feed, play, clean, or nap!", "I didn't get that."])
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  )

  const dictationOnText = useCallback((text) => {
    setLastCommand(text)
    const input = document.querySelector('.chat-input')
    if (input) {
      const nativeSetter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set
      nativeSetter.call(input, (input.value === undefined || input.value === '' ? '' : input.value + ' ') + text)
      input.dispatchEvent(new Event('input', { bubbles: true }))
      input.focus()
    }
  }, [])

  const toggleDictation = useCallback(() => {
    toggleListening(dictationOnText)
  }, [toggleListening, dictationOnText])

  const micBusy = listening

  return (
    <div className="app">
      <header className="topbar">
        <h1 className="logo">TAMA<i>•</i>ENGLISH</h1>
        <div className="topbar-actions">
          <button
            type="button"
            className={`voice-btn${listening ? ' voice-btn--listening' : ''}`}
            onClick={() => toggleListening(handleCommand)}
            disabled={!supported.stt}
            title={supported.stt ? 'Pet commands: feed, play, clean, nap' : 'Speech recognition not supported in this browser'}
            aria-pressed={listening}
          >
            🎤 {listening ? 'Listening…' : 'Pet'}
          </button>
          <button
            type="button"
            className="voice-btn"
            onClick={() => setVoiceOn((v) => !v)}
            title="Kelly voice on/off"
            aria-pressed={voiceOn}
          >
            {voiceOn ? '🔊' : '🔇'}
          </button>
        </div>
      </header>

      <main className="shell">
        <div className="screen">
          <div className={`scene scene--${mood}`}>
            <Pet stats={stats} />
            <div className="stars-screen" aria-hidden="true" />
          </div>
          <div className="scanlines" aria-hidden="true" />
          <span className={`led ${mood === 'sick' ? 'led--sick' : mood === 'sleep' ? 'led--sleep' : ''}`} />
        </div>

        <div className="meta-row">
          <span className="chip">Name <b>Kelly</b></span>
          <span className="chip">Age <b>{formatAge(stats.age)}</b></span>
          <span className="chip">Stage <b>{stage}</b></span>
        </div>

        <StatsBar stats={stats} />

        <Controls
          onFeed={onFeed}
          onPlay={onPlay}
          onClean={onClean}
          onNap={onNap}
          onReset={onReset}
          sleeping={stats.sleeping}
        />

        <div className="log-panel" aria-live="polite">
          <h2 className="log-title">Pet Diary</h2>
          <ul className="log-list">
            {log.map((entry) => (
              <li key={entry.id} className="log-entry">{entry.msg}</li>
            ))}
          </ul>
          {listening && lastCommand && (
            <p className="heard">
              Heard: “{lastCommand}”{micBusy && chat.scenario ? ' — but mic is being used for the chat below.' : ''}
            </p>
          )}
        </div>
      </main>

      <LearnPanel chat={chat} voiceOn={voiceOn} speak={speak} listeningMic={listening} toggleDictation={toggleDictation} />

      <footer className="footer">
        Kelly is Ollama-powered — paste your Ollama server, press Connect, then pick a place on the world map to start your English adventure! Try “At the Restaurant” first! 🍝
      </footer>
    </div>
  )
}