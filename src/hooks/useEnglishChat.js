import { useCallback, useEffect, useRef, useState } from 'react'
import { chat, fetchModels, normalizeUrl } from '../lib/ollama'
import { buildScenarioSystemPrompt } from '../lessons/scenarios'

const SETTINGS_KEY = 'tama-english-settings'

const loadSettings = () => {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY)
    return raw ? JSON.parse(raw) : {}
  } catch {
    return {}
  }
}

export function useEnglishChat(onKidTurn) {
  const saved = useRef(loadSettings()).current
  const [baseUrl, setBaseUrl] = useState(saved.baseUrl || '')
  const [model, setModel] = useState(saved.model || '')
  const [models, setModels] = useState([])
  const [status, setStatus] = useState('idle')
  const [systemPrompt, setSystemPrompt] = useState('')
  const [messages, setMessages] = useState([])
  const [scenario, setScenario] = useState(null)
  const [loading, setLoading] = useState(false)
  const [hint, setHint] = useState('')
  const [feedback, setFeedback] = useState('')
  const [error, setError] = useState('')

  const onKidTurnRef = useRef(onKidTurn)
  onKidTurnRef.current = onKidTurn
  const statusRef = useRef(status)
  statusRef.current = status

  const persistSettings = useCallback((url, mdl) => {
    try {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify({ baseUrl: url, model: mdl }))
    } catch {
      // storage unavailable
    }
  }, [])

  const checkServer = useCallback(async (rawUrl) => {
    const url = normalizeUrl(rawUrl === undefined ? baseUrl : rawUrl)
    setStatus('checking')
    setError('')
    try {
      const list = await fetchModels(url)
      setModels(list)
      const nextModel = model && list.includes(model) ? model : list[0] || ''
      if (model !== nextModel) setModel(nextModel)
      setBaseUrl(url)
      persistSettings(url, nextModel)
      setStatus('ready')
      return true
    } catch {
      setStatus('error')
      setError(`Could not reach Ollama at ${url}. Is it running?`)
      return false
    }
  }, [baseUrl, model, persistSettings])

  useEffect(() => {
    checkServer()
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const callModel = useCallback(
    async (history) => {
      if (statusRef.current === 'error' && !models.length) {
        throw new Error('Ollama is not connected.')
      }
      const url = normalizeUrl(baseUrl)
      if (!model) throw new Error('No model selected.')
      setLoading(true)
      setError('')
      try {
        return await chat(url, model, history)
      } catch (err) {
        setError(err.message || 'Something went wrong talking to Ollama.')
        setStatus('error')
        throw err
      } finally {
        setLoading(false)
      }
    },
    [baseUrl, model, models.length],
  )

  const startConversation = useCallback(
    async (sc) => {
      setScenario(sc)
      setMessages([])
      setHint('')
      setFeedback(sc.brief ? `Goal: ${sc.brief || ''}` : '')
      const sys = buildScenarioSystemPrompt(sc)
      setSystemPrompt(sys)
      setMessages([{ role: 'assistant', content: sc.intro }])
      setError('')
    },
    [],
  )

  const sendMessage = useCallback(
    async (text) => {
      const trimmed = String(text || '').trim()
      if (!trimmed || loading) return
      setHint('')
      const history = []
      if (systemPrompt) history.push({ role: 'system', content: systemPrompt })
      for (const m of messages) history.push({ role: m.role, content: m.content })
      history.push({ role: 'user', content: trimmed })
      setMessages((prev) => [...prev, { role: 'user', content: trimmed }])
      setFeedback('')
      try {
        const reply = await callModel(history)
        setMessages((prev) => [...prev, { role: 'assistant', content: reply }])
        onKidTurnRef.current?.()
      } catch {
        // error surfaced in UI
      }
    },
    [callModel, loading, messages, systemPrompt],
  )

  const giveHint = useCallback(async () => {
    if (!scenario || loading) return
    setHint('Kelly is thinking...')
    const history = [{ role: 'system', content: systemPrompt }]
    for (const m of messages) history.push({ role: m.role, content: m.content })
    history.push({
      role: 'user',
      content:
        '(Ops, the kid needs a little help. Give ONE simple English sentence the kid could say next, starting with "Try: ".)',
    })
    try {
      const reply = await callModel(history)
      setHint(reply.replace(/^Try:\s*/i, 'Try: '))
    } catch {
      setHint('')
    }
  }, [callModel, loading, messages, scenario, systemPrompt])

  const resetConversation = useCallback(() => {
    setScenario(null)
    setMessages([])
    setSystemPrompt('')
    setHint('')
    setFeedback('')
    setError('')
  }, [])

  return {
    baseUrl,
    setBaseUrl,
    model,
    setModel: (m) => {
      setModel(m)
      persistSettings(normalizeUrl(baseUrl), m)
    },
    models,
    status,
    checkServer,
    messages,
    scenario,
    loading,
    hint,
    feedback,
    error,
    startConversation,
    sendMessage,
    giveHint,
    resetConversation,
  }
}