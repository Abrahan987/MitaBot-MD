import fetch from 'node-fetch'

const ENDPOINT = process.env.AI_ENDPOINT || 'https://text.pollinations.ai/openai'
const MODEL = process.env.AI_MODEL || 'openai'

export async function chat(prompt, { system, image, model = MODEL, timeout = 60000 } = {}) {
  const messages = []
  if (system) messages.push({ role: 'system', content: system })
  messages.push({
    role: 'user',
    content: image
      ? [
          { type: 'text', text: prompt },
          { type: 'image_url', image_url: { url: image } },
        ]
      : prompt,
  })

  const res = await fetch(ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ model, messages, referrer: 'MitaBot-MD' }),
    timeout,
  })

  if (!res.ok) {
    const text = await res.text().catch(() => '')
    throw new Error(`IA respondió ${res.status}: ${text.slice(0, 120)}`)
  }

  const data = await res.json()
  const content = data?.choices?.[0]?.message?.content
  if (!content) throw new Error('La IA no devolvió respuesta.')
  return content.trim()
}

export async function simple(prompt, opts = {}) {
  const url = `https://text.pollinations.ai/${encodeURIComponent(prompt)}`
  const res = await fetch(url, { timeout: opts.timeout || 60000 })
  if (!res.ok) throw new Error(`IA respondió ${res.status}`)
  return (await res.text()).trim()
}
