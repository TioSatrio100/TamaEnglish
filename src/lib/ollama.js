export const DEFAULT_OLLAMA_URL = 'http://localhost:11434'

export function normalizeUrl(raw) {
  let url = String(raw || '').trim().replace(/\/+$/, '')
  if (!url) url = DEFAULT_OLLAMA_URL
  if (!/^https?:\/\//i.test(url)) url = `http://${url}`
  return url
}

const withTimeout = (ms, request) => {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), ms)
  return request(controller.signal).finally(() => clearTimeout(timer))
}

export async function fetchModels(baseUrl) {
  return withTimeout(15000, async (signal) => {
    const res = await fetch(`${baseUrl}/api/tags`, { signal })
    if (!res.ok) throw new Error(`Ollama answered with ${res.status}`)
    const data = await res.json()
    return (data.models || []).map((m) => m.name)
  })
}

export async function chat(baseUrl, model, messages) {
  return withTimeout(90000, async (signal) => {
    const res = await fetch(`${baseUrl}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ model, messages, stream: false }),
      signal,
    })
    if (!res.ok) {
      const body = await res.text().catch(() => '')
      throw new Error(`Ollama answered with ${res.status} ${body.slice(0, 120)}`)
    }
    const data = await res.json()
    return data.message?.content?.trim() || '...'
  })
}