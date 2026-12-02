import fs from 'fs'
import fetch from 'node-fetch'
import path from 'path'
import { lookup } from 'mime-types'
import { download, removeFile, info } from '../lib/ytdlp.js'

const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
const MAX_DOC = 64 * 1024 * 1024

async function mediafire(url) {
  const page = await fetch(url, { headers: { 'User-Agent': UA }, timeout: 30000 })
  const html = await page.text()
  const link = html.match(/href="(https?:\/\/download[^"]+)"/)
  if (!link) throw new Error('MediaFire: enlace no disponible.')
  const name = html.match(/<div class="filename">([^<]+)</)?.[1]?.trim()
  const res = await fetch(link[1], { headers: { 'User-Agent': UA }, timeout: 120000 })
  if (!res.ok) throw new Error(`MediaFire: HTTP ${res.status}`)
  return { buffer: await res.buffer(), fileName: name || 'archivo' }
}

let handler = async (m, { conn, text, usedPrefix, command }) => {
  const url = (text || '').trim()
  if (!/^https?:\/\//i.test(url)) {
    throw `*⚠️ Ingresa un enlace válido.*\n\n*Ejemplo:*\n${usedPrefix + command} https://www.youtube.com/watch?v=xxxx`
  }

  await m.reply('⏳ *Buscando y descargando contenido...*')

  try {
    if (/mediafire\.com/i.test(url)) {
      const { buffer, fileName } = await mediafire(url)
      if (buffer.length > MAX_DOC) throw new Error('El archivo es demasiado grande.')
      await conn.sendMessage(m.chat, {
        document: buffer,
        fileName,
        mimetype: lookup(fileName) || 'application/octet-stream',
        caption: `📦 *${fileName}*\n📊 ${(buffer.length / 1048576).toFixed(2)} MB`,
      }, { quoted: m })
      return
    }

    let meta = {}
    try { meta = await info(url) } catch {}

    const isAudioOnly = /music\.youtube|soundcloud|spotify/i.test(url)
    const res = await download(url, { mode: isAudioOnly ? 'audio' : 'video', quality: 360 })
    const buffer = fs.readFileSync(res.path)
    removeFile(res.path)

    const title = meta.title || path.basename(res.path, `.${res.ext}`) || 'archivo'
    const safeTitle = title.replace(/[\\/:*?"<>|]+/g, '').trim().slice(0, 100) || 'archivo'
    const caption = `🎬 *${title}*\n📦 ${(buffer.length / 1048576).toFixed(2)} MB`

    const isAudio = ['m4a', 'mp3', 'opus', 'ogg'].includes(res.ext)
    if (isAudio) {
      await conn.sendMessage(m.chat, {
        audio: buffer,
        mimetype: res.ext === 'mp3' ? 'audio/mpeg' : 'audio/mp4',
        fileName: `${safeTitle}.${res.ext}`,
      }, { quoted: m })
    } else if (buffer.length > 16 * 1024 * 1024) {
      await conn.sendMessage(m.chat, { document: buffer, mimetype: 'video/mp4', fileName: `${safeTitle}.${res.ext}`, caption }, { quoted: m })
    } else {
      await conn.sendMessage(m.chat, { video: buffer, mimetype: 'video/mp4', fileName: `${safeTitle}.${res.ext}`, caption }, { quoted: m })
    }
  } catch (e) {
    console.error('[aio]', e)
    await m.reply(`❌ *Error:* ${e.message}`)
  }
}

handler.help = ['dl <link>']
handler.tags = ['downloader']
handler.command = ['dl', 'aio', 'download']
handler.limit = true

export default handler
