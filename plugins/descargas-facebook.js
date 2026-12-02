import fs from 'fs'
import { download, removeFile } from '../lib/ytdlp.js'

const handler = async (m, { text, conn, usedPrefix, command }) => {
  const url = (text || '').trim()
  if (!/^https?:\/\//i.test(url)) {
    return conn.reply(m.chat, `${global.emoji} Ingresa un enlace de Facebook.\n\n*Ejemplo:*\n${usedPrefix + command} https://www.facebook.com/watch/?v=123456789`, m)
  }

  try {
    await m.react(global.rwait)
  } catch {}

  try {
    const res = await download(url, { mode: 'video', quality: 720 })
    const buffer = fs.readFileSync(res.path)
    removeFile(res.path)

    await conn.sendMessage(m.chat, {
      video: buffer,
      caption: `${global.emoji} Aquí tienes ฅ^•ﻌ•^ฅ`,
      fileName: 'facebook.mp4',
      mimetype: 'video/mp4',
    }, { quoted: m })

    try { await m.react(global.done) } catch {}
  } catch (e) {
    console.error('[facebook]', e)
    await conn.reply(m.chat, `${global.msm} No se pudo descargar.\n*Error:* ${e.message}`, m)
    try { await m.react(global.error) } catch {}
  }
}

handler.help = ['facebook <link>', 'fb <link>']
handler.tags = ['descargas']
handler.command = ['facebook', 'fb']
handler.group = true
handler.limit = true

export default handler
