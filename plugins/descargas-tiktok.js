import fetch from 'node-fetch'
import fs from 'fs'
import { download, removeFile } from '../lib/ytdlp.js'

async function viaTikwm(url) {
  const res = await fetch(`https://www.tikwm.com/api/?url=${encodeURIComponent(url)}&hd=1`, { timeout: 20000 })
  const json = await res.json()
  if (json?.code !== 0 || !json?.data?.play) throw new Error('tikwm no devolvió el video.')
  const media = await fetch(`https://www.tikwm.com${json.data.play}`, { timeout: 60000 })
  if (!media.ok) throw new Error('No se pudo bajar el video de tikwm.')
  return { buffer: await media.buffer(), title: json.data.title }
}

var handler = async (m, { conn, text, usedPrefix, command }) => {
  const url = (text || '').trim()
  if (!/^https?:\/\//i.test(url)) {
    return m.reply(`${global.emoji} Ingresa un enlace de TikTok.\n\n*Ejemplo:*\n${usedPrefix + command} https://vm.tiktok.com/ZMxxxxx/`)
  }

  await m.reply(`${global.emoji} Espera un momento, estoy descargando tu video...`)

  try {
    let buffer
    let title = 'TikTok'
    try {
      const res = await download(url, { mode: 'video', quality: 720 })
      buffer = fs.readFileSync(res.path)
      removeFile(res.path)
    } catch (e) {
      const fallback = await viaTikwm(url)
      buffer = fallback.buffer
      title = fallback.title || title
    }

    await conn.sendMessage(m.chat, {
      video: buffer,
      mimetype: 'video/mp4',
      fileName: 'tiktok.mp4',
      caption: `${global.emoji} Aquí tienes ฅ^•ﻌ•^ฅ${title && title !== 'TikTok' ? `\n\n*${title}*` : ''}`,
    }, { quoted: m })
  } catch (error) {
    await m.reply(`❌ No se pudo descargar.\n*Error:* ${error.message}`)
  }
}

handler.help = ['tiktok <link>', 'tt <link>']
handler.tags = ['descargas']
handler.command = ['tiktok', 'tt']
handler.limit = true

export default handler
