import fs from 'fs'
import { download, removeFile } from '../lib/ytdlp.js'

const handler = async (m, { text, conn, usedPrefix, command }) => {
  const url = (text || '').trim()
  if (!/^https?:\/\//i.test(url)) {
    return conn.reply(m.chat, `${global.emoji} Ingresa un enlace de Instagram.\n\n*Ejemplo:*\n${usedPrefix + command} https://www.instagram.com/reel/xxxxx/`, m)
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
      caption: `${global.emoji} Aquí tienes.`,
      fileName: 'instagram.mp4',
      mimetype: 'video/mp4',
    }, { quoted: m })

    try { await m.react(global.done) } catch {}
  } catch (e) {
    console.error('[instagram]', e)
    await conn.reply(m.chat, `${global.msm} No se pudo descargar.\n*Error:* ${e.message}\n\n> Si la publicación es privada, el bot no puede acceder.`, m)
    try { await m.react(global.error) } catch {}
  }
}

handler.command = ['instagram', 'ig']
handler.tags = ['descargas']
handler.help = ['instagram <link>', 'ig <link>']
handler.group = true
handler.limit = true

export default handler
