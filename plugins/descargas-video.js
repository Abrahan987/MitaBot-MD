import yts from 'yt-search'
import fs from 'fs'
import { download, removeFile, search } from '../lib/ytdlp.js'

const MAX_INLINE = 16 * 1024 * 1024

let handler = async (m, { conn, text, command, usedPrefix }) => {
  if (!text) {
    throw `✳️ Ingresa el nombre o el enlace del video.\nEjemplo: *${usedPrefix + command} bad bunny monaco*`
  }

  let url = text.trim()
  let meta = {}

  try {
    if (!/^https?:\/\//i.test(url)) {
      const found = await search(url, { limit: 1 }).catch(() => [])
      if (found.length) {
        url = found[0].url
        meta = found[0]
      } else {
        const list = await yts(url)
        if (!list.videos.length) throw new Error('Video no encontrado, intenta con otro título.')
        const v = list.videos[0]
        url = v.url
        meta = {
          title: v.title,
          duration: v.timestamp,
          thumbnail: v.thumbnail,
          uploader: v.author?.name,
          views: v.views,
          ago: v.ago,
        }
      }
    }

    await m.reply('*⏳ Buscando y procesando el video...*')

    const result = await download(url, { mode: 'video', quality: 360 })
    const buffer = fs.readFileSync(result.path)
    removeFile(result.path)

    const title = meta.title || 'Video'
    const fileName = `${title.replace(/[\\/:*?"<>|]+/g, '').trim().slice(0, 100) || 'video'}.mp4`
    const caption = `
乂  *Y T - V I D E O*

   ⭔  *Título* : ${title}
   ⭔  *Canal* : ${meta.uploader || 'Desconocido'}
   ⭔  *Duración* : ${meta.duration || 'N/A'}
   ⭔  *Calidad* : 360p
   ⭔  *Peso* : ${(buffer.length / 1048576).toFixed(2)} MB
`.trim()

    const asDocument = command === 'videodoc' || command === 'ytmp4' || buffer.length > MAX_INLINE
    await conn.sendMessage(m.chat, asDocument
      ? { document: buffer, mimetype: 'video/mp4', fileName, caption }
      : { video: buffer, mimetype: 'video/mp4', fileName, caption }, { quoted: m })
  } catch (e) {
    console.error('[video]', e)
    await m.reply(`❌ No se pudo descargar el video.\n*Error:* ${e.message}`)
  }
}

handler.help = ['video <título|url>', 'mp4 <título|url>', 'videodoc <título|url>', 'ytmp4 <título|url>']
handler.tags = ['downloader']
handler.command = ['video', 'videodoc', 'mp4', 'ytmp4']
handler.limit = true

export default handler
