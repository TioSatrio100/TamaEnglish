import { useCallback, useEffect, useRef, useState } from 'react'

export function useVoice() {
  const [listening, setListening] = useState(false)
  const [supported, setSupported] = useState({ tts: false, stt: false })
  const recRef = useRef(null)
  const handlerRef = useRef(null)

  useEffect(() => {
    const tts = typeof window !== 'undefined' && 'speechSynthesis' in window
    const stt =
      typeof window !== 'undefined' &&
      ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window)
    setSupported({ tts, stt })

    if (!stt) return undefined
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition
    const rec = new SR()
    rec.continuous = false
    rec.interimResults = false
    rec.lang = 'en-US'

    rec.onresult = (event) => {
      for (let i = event.resultIndex; i < event.results.length; i += 1) {
        const text = event.results[i][0].transcript.trim().toLowerCase()
        handlerRef.current?.(text)
      }
    }
    rec.onend = () => setListening(false)
    rec.onerror = () => setListening(false)
    recRef.current = rec

    return () => {
      try {
        rec.abort()
      } catch {
        // already stopped
      }
    }
  }, [])

  const speak = useCallback((text) => {
    if (!supported.tts) return
    window.speechSynthesis.cancel()
    const utterance = new SpeechSynthesisUtterance(text)
    utterance.rate = 1.05
    utterance.pitch = 1.3
    window.speechSynthesis.speak(utterance)
  }, [supported.tts])

  const startListening = useCallback((onCommand) => {
    handlerRef.current = onCommand
    const rec = recRef.current
    if (!rec) return
    setListening(true)
    try {
      rec.start()
    } catch {
      setListening(false)
    }
  }, [])

  const stopListening = useCallback(() => {
    try {
      recRef.current?.stop()
    } catch {
      // already stopped
    }
    setListening(false)
  }, [])

  const toggleListening = useCallback(
    (onCommand) => {
      if (listening) stopListening()
      else startListening(onCommand)
    },
    [listening, startListening, stopListening],
  )

  return { supported, listening, speak, startListening, stopListening, toggleListening }
}