import { useState } from 'react'
import WorldMap from './WorldMap'
import ChatPanel from './ChatPanel'

const STATUS_LABEL = {
  idle: 'Connecting…',
  checking: 'Connecting…',
  ready: 'Ollama ready',
  error: 'Offline',
}

export default function LearnPanel({ chat, voiceOn, speak, listeningMic, toggleDictation }) {
  const [urlInput, setUrlInput] = useState(chat.baseUrl || 'http://localhost:11434')
  const { baseUrl, status, models, model, setModel, checkServer } = chat
  const connected = status === 'ready'

  return (
    <aside className="learn">
      <div className="settings">
        <div className={`status-pill status-pill--${status}`}>
          <span className={`dot dot--${status}`} aria-hidden="true" />
          {STATUS_LABEL[status] || status}
        </div>
        <div className="settings-row">
          <label className="settings-label" htmlFor="ollama-url">Ollama server</label>
          <div className="settings-line">
            <input
              id="ollama-url"
              className="url-input"
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              onBlur={() => setUrlInput(baseUrl || urlInput)}
              placeholder="http://localhost:11434"
              spellCheck="false"
            />
            <button type="button" className="connect-btn" onClick={() => checkServer(urlInput)}>
              Connect
            </button>
          </div>
          <div className="settings-line">
            {models.length ? (
              <select className="url-input" value={model} onChange={(e) => setModel(e.target.value)} aria-label="Ollama model">
                {models.map((m) => (
                  <option key={m} value={m}>{m}</option>
                ))}
              </select>
            ) : (
              <input
                className="url-input"
                value={model}
                onChange={(e) => setModel(e.target.value)}
                placeholder="model name, e.g. llama3.2"
                aria-label="Ollama model name"
              />
            )}
          </div>
          {!connected && (
            <p className="settings-help">
              Paste your Ollama address above (default <code>http://localhost:11434</code>), then press Connect.
              Not installed? Run <code>ollama serve</code> after installing from ollama.com.
            </p>
          )}
        </div>
      </div>

      {!chat.scenario ? (
          <WorldMap onPick={chat.startConversation} disabled={!connected} />
        ) : (
          <ChatPanel
            chat={chat}
            voiceOn={voiceOn}
            speak={speak}
            listeningMic={listeningMic}
            toggleDictation={toggleDictation}
          />
        )}
    </aside>
  )
}