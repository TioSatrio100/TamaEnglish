import { useState } from 'react'
import { FREE_TALK } from '../lessons/scenarios'

export default function ChatPanel({
  chat,
  voiceOn,
  speak,
  listeningMic,
  toggleDictation,
}) {
  const [input, setInput] = useState('')

  const {
    scenario,
    messages,
    loading,
    hint,
    feedback,
    error,
    sendMessage,
    giveHint,
    resetConversation,
  } = chat

  const starters = scenario && scenario !== FREE_TALK
    ? scenario.starters
    : FREE_TALK.starters

  const submit = () => {
    if (!input.trim()) return
    sendMessage(input)
    setInput('')
  }

  const onKey = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      submit()
    }
  }

  const readAloud = (text) => speak(text)

  return (
    <div className="chat">
      <div className="chat-head">
        <div className="chat-kelly">
          <span className="chat-avatar" aria-hidden="true">🦉</span>
          <div>
            <h2 className="chat-name">Coach Kelly</h2>
            {scenario ? (
              <p className="chat-scenario">
                {scenario.icon} {scenario.name} <button type="button" className="link-btn" onClick={resetConversation}>↺ new visit</button>
              </p>
            ) : (
              <p className="chat-scenario">Pick a place above to start role-playing!</p>
            )}
          </div>
        </div>
        {scenario && (
          <button type="button" className="hint-btn" onClick={giveHint} disabled={loading}>
            💡 Hint
          </button>
        )}
      </div>

      {feedback && <p className="chat-goal">{feedback}</p>}

      <div className="messages">
        {!scenario && (
          <div className="empty-chat">
            <span className="empty-emoji" aria-hidden="true">🦉</span>
            <p>Hi, I am Kelly! Pick a place to visit and we can practice English together. You can also press the mic 🎤 to talk to me!</p>
          </div>
        )}

        {messages.map((m, i) => (
          <div key={i} className={`bubble bubble--${m.role}`}>
            {m.role === 'assistant' && (
              <span className="bubble-avatar" aria-hidden="true">🦉</span>
            )}
            <div className="bubble-body">
              <p className="bubble-text">{m.content}</p>
              {m.role === 'assistant' && (
                <button type="button" className="speak-btn" title="Read aloud" onClick={() => readAloud(m.content)} aria-label="Read aloud">
                  🔊
                </button>
              )}
            </div>
          </div>
        ))}

        {loading && (
          <div className="bubble bubble--assistant">
            <span className="bubble-avatar" aria-hidden="true">🦉</span>
            <div className="bubble-body typing">
              <span />
              <span />
              <span />
            </div>
          </div>
        )}
      </div>

      {hint && <div className="chat-hint">{hint}</div>}
      {error && <div className="chat-error">{error}</div>}

      {scenario && (
        <div className="chips">
          {starters.map((s) => (
            <button key={s} type="button" className="chip-btn" onClick={() => sendMessage(s)} disabled={loading}>
              {s}
            </button>
          ))}
        </div>
      )}

      <div className="chat-input-row">
        <input
          className="chat-input"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={onKey}
          placeholder={scenario ? 'Type your answer here...' : 'Say hi to start! (or tap a place)'}
          disabled={!scenario || loading}
          aria-label="Your English answer"
        />
        <button
          type="button"
          className={`mic-btn${listeningMic ? ' mic-btn--on' : ''}`}
          onClick={toggleDictation}
          disabled={!scenario || loading || !('SpeechRecognition' in window || 'webkitSpeechRecognition' in window)}
          title="Speak your answer"
          aria-pressed={listeningMic}
        >
          🎤
        </button>
        <button type="button" className="send-btn" onClick={submit} disabled={!scenario || loading || !input.trim()}>
          ➤
        </button>
      </div>
      <p className="chat-tip">
        {voiceOn ? 'Kelly reads her replies out loud — press 🔊 on a message to hear it again.' : ''}
      </p>
    </div>
  )
}