import { chat } from '../lib/ai.js'

var handler = async (m, { conn, text, usedPrefix, command }) => {
  if (!text) {
    return conn.reply(m.chat, `${global.emoji} Ingresa una petición para que la IA responda.\n\n*Ejemplo:*\n${usedPrefix + command} ¿qué es la fotosíntesis?`, m)
  }

  try { await m.react(global.rwait) } catch {}
  try { await conn.sendPresenceUpdate('composing', m.chat) } catch {}

  try {
    const res = await chat(text, {
      system: `Tu nombre es ${global.botname || 'MitaBot'} y fuiste creada por JonathanG. Respondes siempre en español, de forma clara y breve.`,
    })
    await m.reply(res)
    try { await m.react(global.done) } catch {}
  } catch (e) {
    console.error('[gemini]', e)
    try { await m.react(global.error) } catch {}
    await conn.reply(m.chat, `${global.msm} La IA no pudo responder.\n*Error:* ${e.message}`, m)
  }
}

handler.command = ['gemini']
handler.help = ['gemini <texto>']
handler.tags = ['ai']
handler.limit = true

export default handler
