import { chat } from '../lib/ai.js'

const handler = (m) => m

const IGNORED = ['serbot', 'bots', 'jadibot', 'menu', 'menu2', 'play', 'play2', 'playdoc', 'tiktok', 'facebook', 'infobot', 'estado', 'ping', 'sc', 'sticker', 'wm', 'qc']

handler.before = async (m) => {
  const chatDb = global.db?.data?.chats?.[m.chat]
  if (!chatDb?.simi) return true
  if (!m.text) return true
  if (/^(false|disable|off|0)$/i.test(m.text.trim())) return true

  const lower = m.text.toLowerCase()
  if (IGNORED.some(word => lower.startsWith(word))) return true

  try {
    const reply = await chat(m.text, {
      system: 'Eres Simi, un bot de WhatsApp divertido y amigable. Responde en español, en mensajes cortos (máximo 2 frases).',
    })
    await global.conn.reply(m.chat, reply, m)
  } catch (e) {
    console.error('[simi]', e.message)
  }
  return !0
}

export default handler
