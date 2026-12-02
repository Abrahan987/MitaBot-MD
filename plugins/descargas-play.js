import yts from 'yt-search'
import fs from 'fs'
import pkg from '@whiskeysockets/baileys'
import { download, removeFile, search, detect } from '../lib/ytdlp.js'
const { prepareWAMessageMedia, generateWAMessageFromContent, proto } = pkg

const TIMEOUT = 5 * 60 * 1000
const MAX_INLINE = 16 * 1024 * 1024

const cleanName = (name = 'audio') =>
  name.replace(/[\\/:*?"<>|]+/g, '').trim().slice(0, 100) || 'audio'

let handler = async (m, { conn, text, command, usedPrefix }) => {
  if (!text) {
    throw `✳️ Ingresa el nombre o el enlace.\nEjemplo: *${usedPrefix + command} believer imagine dragons*`
  }

  await m.reply('*🔍 Buscando contenido...*')

  let url = text.trim()
  let video = {}

  if (!/^https?:\/\//i.test(url)) {
    const found = await search(url, { limit: 1 }).catch(() => [])
    if (found.length) {
      url = found[0].url
      video = { title: found[0].title, timestamp: found[0].duration, thumbnail: found[0].thumbnail, author: { name: found[0].uploader } }
    } else {
      const list = await yts(url)
      if (!list.videos.length) throw new Error('No se encontró el video, intenta con otro título.')
      const v = list.videos[0]
      url = v.url
      video = { title: v.title, timestamp: v.timestamp, thumbnail: v.thumbnail, author: { name: v.author?.name }, views: v.views, ago: v.ago }
    }
  } else {
    video = await search(url, { limit: 1 }).then(r => r[0] || {}).catch(() => ({}))
  }

  global.db.data.users[m.sender] = global.db.data.users[m.sender] || {}
  const user = global.db.data.users[m.sender]
  user.lastVideo = url
  user.lastVideoTime = Date.now()

  const caption = `
*🎵 Título:* ${video.title || 'Desconocido'}
*👤 Canal:* ${video.author?.name || 'Desconocido'}
*⏱️ Duración:* ${video.timestamp || 'N/A'}
${video.views ? `*👁️ Vistas:* ${Number(video.views).toLocaleString()}` : ''}
${video.ago ? `*📅 Publicado:* ${video.ago}` : ''}

👇 *Selecciona una opción abajo:*
  `.trim()

  const buttons = [
    { name: 'quick_reply', buttonParamsJson: JSON.stringify({ display_text: '🎵 Audio MP3', id: '1' }) },
    { name: 'quick_reply', buttonParamsJson: JSON.stringify({ display_text: '🎬 Video MP4', id: '2' }) },
    { name: 'quick_reply', buttonParamsJson: JSON.stringify({ display_text: '📄 Audio Doc', id: '3' }) },
    { name: 'quick_reply', buttonParamsJson: JSON.stringify({ display_text: '📁 Video Doc', id: '4' }) },
    { name: 'quick_reply', buttonParamsJson: JSON.stringify({ display_text: '🎙️ Nota de Voz', id: '5' }) },
  ]

  let header = {}
  if (video.thumbnail) {
    try {
      header = await prepareWAMessageMedia({ image: { url: video.thumbnail } }, { upload: conn.waUploadToServer })
    } catch {
      header = {}
    }
  }

  const msg = generateWAMessageFromContent(m.chat, {
    viewOnceMessage: {
      message: {
        messageContextInfo: { deviceListMetadata: {}, deviceListMetadataVersion: 2 },
        interactiveMessage: proto.Message.InteractiveMessage.create({
          body: proto.Message.InteractiveMessage.Body.create({ text: caption }),
          footer: proto.Message.InteractiveMessage.Footer.create({ text: global?.wm || 'YouTube Downloader' }),
          header: proto.Message.InteractiveMessage.Header.create({ hasMediaAttachment: !!header.imageMessage, ...header }),
          nativeFlowMessage: proto.Message.InteractiveMessage.NativeFlowMessage.create({ buttons }),
        }),
      },
    },
  }, { quoted: m })

  await conn.relayMessage(m.chat, msg.message, {})
}

handler.help = ['play <título|url>', 'ytmp3 <título|url>']
handler.tags = ['downloader']
handler.command = ['play', 'ytmp3']
handler.limit = true

export default handler

handler.before = async function (m, { conn }) {
  if (!m.text) return

  const user = global.db.data.users[m.sender]
  if (!user || !user.lastVideo) return

  let text = m.text.trim()
  if (text === '🎵 Audio MP3') text = '1'
  if (text === '🎬 Video MP4') text = '2'
  if (text === '📄 Audio Doc') text = '3'
  if (text === '📁 Video Doc') text = '4'
  if (text === '🎙️ Nota de Voz') text = '5'

  if (!['1', '2', '3', '4', '5'].includes(text)) return

  if (Date.now() - (user.lastVideoTime || 0) > TIMEOUT) {
    delete user.lastVideo
    delete user.lastVideoTime
    return m.reply('⏱️ El tiempo para descargar este video ha expirado. Busca de nuevo.')
  }

  const url = user.lastVideo
  delete user.lastVideo
  delete user.lastVideoTime

  try {
    if (text === '1' || text === '3') {
      await m.reply(text === '1' ? '*🎧 Descargando audio...*' : '*📄 Descargando documento de audio...*')
      const { ffmpeg } = detect()
      const res = await download(url, { mode: 'audio', audioFormat: ffmpeg ? 'mp3' : 'm4a' })
      const buffer = fs.readFileSync(res.path)
      removeFile(res.path)
      const name = `${cleanName(m.pushName || 'audio')}.${res.ext}`

      if (text === '1') {
        await conn.sendMessage(m.chat, { audio: buffer, mimetype: res.ext === 'mp3' ? 'audio/mpeg' : 'audio/mp4', fileName: name, ptt: false }, { quoted: m })
      } else {
        await conn.sendMessage(m.chat, { document: buffer, mimetype: res.ext === 'mp3' ? 'audio/mpeg' : 'audio/mp4', fileName: name }, { quoted: m })
      }
      return true
    }

    if (text === '2' || text === '4') {
      await m.reply(text === '2' ? '*🎬 Descargando video...*' : '*📁 Descargando documento de video...*')
      const res = await download(url, { mode: 'video', quality: 360 })
      const buffer = fs.readFileSync(res.path)
      removeFile(res.path)
      const name = `${cleanName('video')}.mp4`

      if (text === '2' && buffer.length <= MAX_INLINE) {
        await conn.sendMessage(m.chat, { video: buffer, mimetype: 'video/mp4', fileName: name, caption: '🎬 *Listo*' }, { quoted: m })
      } else {
        await conn.sendMessage(m.chat, { document: buffer, mimetype: 'video/mp4', fileName: name, caption: '📁 *Listo*' }, { quoted: m })
      }
      return true
    }

    if (text === '5') {
      const { ffmpeg } = detect()
      if (!ffmpeg) {
        await m.reply('⚠️ La nota de voz necesita ffmpeg instalado. Te envío el audio normal.')
        const res = await download(url, { mode: 'audio' })
        const buffer = fs.readFileSync(res.path)
        removeFile(res.path)
        await conn.sendMessage(m.chat, { audio: buffer, mimetype: 'audio/mp4', ptt: false }, { quoted: m })
        return true
      }
      await m.reply('*🎙️ Procesando nota de voz...*')
      const res = await download(url, { mode: 'audio', audioFormat: 'opus' })
      const buffer = fs.readFileSync(res.path)
      removeFile(res.path)
      await conn.sendMessage(m.chat, { audio: buffer, mimetype: 'audio/ogg; codecs=opus', ptt: true }, { quoted: m })
      return true
    }
  } catch (e) {
    console.error('[play]', e)
    await m.reply(`❌ Error: ${e.message}`)
    return true
  }
}
