import fetch from 'node-fetch'
import fs from 'fs'
import path from 'path'
import { lookup } from 'mime-types'

const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
const MAX_BYTES = 64 * 1024 * 1024

async function resolve(url) {
  const res = await fetch(url, { headers: { 'User-Agent': UA }, timeout: 30000 })
  if (!res.ok) throw new Error(`MediaFire respondió ${res.status}.`)
  const html = await res.text()

  const link = html.match(/href="(https?:\/\/download[^"]+)"/)
  if (!link) throw new Error('Enlace no disponible: el archivo fue eliminado o es privado.')

  const name = html.match(/<div class="filename">([^<]+)</)?.[1]?.trim()
  const size = html.match(/<div class="file-size">\s*([^<]+)/)?.[1]?.trim()

  return { direct: link[1], name, size }
}

let handler = async (m, { conn, text, usedPrefix, command }) => {
  const url = (text || '').trim()
  if (!url) return conn.reply(m.chat, `${global.emoji} Ingresa un link de MediaFire.\n\n*Ejemplo:*\n${usedPrefix + command} https://www.mediafire.com/file/xxxx/file.zip/file`, m)
  if (!/^https?:\/\/(www\.)?mediafire\.com\//i.test(url)) {
    return conn.reply(m.chat, `${global.emoji3} Enlace inválido.`, m)
  }

  try { await m.react(global.rwait) } catch {}

  try {
    const { direct, name, size } = await resolve(url)
    const res = await fetch(direct, { headers: { 'User-Agent': UA }, timeout: 120000 })
    if (!res.ok) throw new Error(`No se pudo descargar (HTTP ${res.status}).`)

    const buffer = await res.buffer()
    if (buffer.length > MAX_BYTES) throw new Error(`El archivo supera el límite de ${MAX_BYTES / 1048576} MB.`)

    const fileName = name || decodeURIComponent(path.basename(new URL(direct).pathname)) || 'archivo'
    const mimetype = lookup(fileName) || 'application/octet-stream'

    const caption = `乂 MEDIAFIRE - DESCARGAS 乂

✩ Nombre » ${fileName}
✩ Peso » ${size || `${(buffer.length / 1048576).toFixed(2)} MB`}
✩ MimeType » ${mimetype}
✩ Enlace » ${url}`

    await conn.sendMessage(m.chat, { document: buffer, fileName, mimetype, caption }, { quoted: m })
    try { await m.react(global.done) } catch {}
  } catch (e) {
    try { await m.react(global.error) } catch {}
    return conn.reply(m.chat, `${global.msm} Ocurrió un error.\n\n${e.message}`, m)
  }
}

handler.command = ['mf', 'mediafire']
handler.help = ['mediafire <link>', 'mf <link>']
handler.tags = ['descargas']
handler.limit = true

export default handler
