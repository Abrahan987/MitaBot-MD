import fetch from 'node-fetch'
import fs from 'fs'
import { download, removeFile, search } from '../lib/ytdlp.js'

const SPOTIFY_RE = /^https?:\/\/(open\.)?spotify\.com\/(intl-[a-z-]+\/)?(track|album|playlist|episode)\/[A-Za-z0-9]+/i
const MAX_INLINE = 16 * 1024 * 1024

const cleanName = (name = 'audio') =>
  name.replace(/[\\/:*?"<>|]+/g, '').trim().slice(0, 100) || 'audio'

async function spotifyMeta(url) {
  try {
    const res = await fetch(`https://open.spotify.com/oembed?url=${encodeURIComponent(url)}`, { timeout: 15000 })
    if (!res.ok) return null
    const data = await res.json()
    return {
      title: data.title,
      cover: data.thumbnail_url,
      provider: data.provider_name,
    }
  } catch {
    return null
  }
}

let handler = async (m, { conn, text, command, usedPrefix }) => {
  if (!text) {
    throw `🎧 Ingresa un enlace de Spotify o el nombre de la canción.\n\n` +
      `*Ejemplos:*\n• ${usedPrefix + command} https://open.spotify.com/track/0VjIjW4GlUZAMYd2vXMi3b\n` +
      `• ${usedPrefix + command} blinding lights`
  }

  const input = text.trim()
  const isSpotify = SPOTIFY_RE.test(input)
  let meta = { title: input, cover: null, provider: 'YouTube' }

  if (isSpotify) {
    await conn.sendMessage(m.chat, { react: { text: '⏳', key: m.key } }).catch(() => {})
    const info = await spotifyMeta(input)
    if (info?.title) meta = { ...meta, ...info }
  }

  const queries = isSpotify ? [`${meta.title} audio`, `${meta.title}`, `${meta.title} lyrics`] : [input]
  const results = []
  for (const query of queries) {
    const found = await search(query, { limit: 5 }).catch(() => [])
    for (const item of found) {
      if (item.url && !results.some(v => v.url === item.url)) results.push(item)
    }
    if (results.length >= 8) break
  }
  if (!results.length) throw new Error('No se encontró la canción.')

  await m.reply(`🎧 *${results[0].title}*\n⏳ Descargando...`)

  let res = null
  let track = null
  const errors = []
  for (const candidate of results.slice(0, 8)) {
    try {
      res = await download(candidate.url, { mode: 'audio', audioFormat: 'm4a' })
      track = candidate
      break
    } catch (e) {
      errors.push(e.message)
    }
  }
  if (!res) throw new Error(errors[0] || 'No se pudo descargar la canción.')

  const buffer = fs.readFileSync(res.path)
  removeFile(res.path)

  const fileName = `${cleanName(track.title)}.${res.ext}`
  const caption = `
「✦」*${track.title}*
> ⴵ Duración: *${track.duration ? new Date(track.duration * 1000).toISOString().slice(14, 19) : 'N/A'}*
> ✦ Fuente: *${meta.provider}*
> 🜸 Peso: *${(buffer.length / 1048576).toFixed(2)} MB*
`.trim()

  try {
    if (meta.cover) {
      await conn.sendMessage(m.chat, { image: { url: meta.cover }, caption }, { quoted: m })
    }
  } catch {}

  await conn.sendMessage(m.chat, {
    audio: buffer,
    mimetype: res.ext === 'mp3' ? 'audio/mpeg' : 'audio/mp4',
    fileName,
    ptt: false,
  }, { quoted: m })

  await conn.sendMessage(m.chat, { react: { text: '✅', key: m.key } }).catch(() => {})
}

handler.help = ['spotify <url|nombre>', 'plays <nombre>']
handler.tags = ['downloader', 'music']
handler.command = ['spotify', 'spotifys', 'spotidown', 'song', 'plays', 'playspotify', 'splay']
handler.limit = true

export default handler
