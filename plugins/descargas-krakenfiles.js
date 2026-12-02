import fs from 'fs'
import fetch from 'node-fetch'
import { lookup } from 'mime-types'
import { download, removeFile } from '../lib/ytdlp.js'

const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
const MAX_BYTES = 64 * 1024 * 1024

async function resolveKraken(pageUrl) {
  const id = pageUrl.match(/krakenfiles\.com\/view\/([A-Za-z0-9]+)/i)?.[1]
  if (!id) throw new Error('Enlace de KrakenFiles inválido.')

  const page = await fetch(pageUrl, { headers: { 'User-Agent': UA }, timeout: 30000 })
  if (!page.ok) throw new Error(`KrakenFiles respondió ${page.status}`)
  const html = await page.text()

  const token = html.match(/name="token"\s+value="([^"]+)"/)?.[1]
  if (!token) throw new Error('No se encontró el token de descarga.')

  const fileName = html.match(/<div class="coin-info-title"[^>]*>\s*([^<]+?)\s*</)?.[1]
    || html.match(/<title>\s*([^<]+?)\s*</)?.[1]

  const post = await fetch(`https://krakenfiles.com/download/${id}`, {
    method: 'POST',
    headers: {
      'User-Agent': UA,
      Referer: pageUrl,
      'Content-Type': 'application/x-www-form-urlencoded',
      Origin: 'https://krakenfiles.com',
    },
    body: new URLSearchParams({ token, userdata: '', fingerprint: '' }).toString(),
    timeout: 40000,
  })
  const data = await post.json().catch(() => ({}))
  if (!data?.url) {
    throw new Error(data?.msg === 'captcha not valid'
      ? 'KrakenFiles pide verificación con captcha (Cloudflare Turnstile) y no se puede automatizar.'
      : (data?.msg || 'KrakenFiles no devolvió el enlace de descarga.'))
  }
  return { directUrl: data.url, fileName }
}

async function fetchBuffer(url) {
  const res = await fetch(url, { headers: { 'User-Agent': UA, Referer: 'https://krakenfiles.com/' }, timeout: 60000 })
  if (!res.ok) throw new Error(`La descarga falló (HTTP ${res.status})`)
  const declared = Number(res.headers.get('content-length') || 0)
  if (declared > MAX_BYTES) throw new Error(`El archivo supera el límite de ${MAX_BYTES / 1048576} MB`)
  const buffer = await res.buffer()
  if (buffer.length > MAX_BYTES) throw new Error(`El archivo supera el límite de ${MAX_BYTES / 1048576} MB`)
  return buffer
}

let handler = async (m, { conn, text, usedPrefix, command }) => {
  const url = (text || '').trim()
  if (!url) {
    throw `✳️ Ejemplo de uso: *${usedPrefix + command} https://krakenfiles.com/view/xxxxxxxx/file.html*`
  }

  try { await m.react(global.rwait) } catch {}
  await m.reply(global.wait)

  try {
    let buffer
    let fileName

    try {
      const { directUrl, fileName: name } = await resolveKraken(url)
      buffer = await fetchBuffer(directUrl)
      fileName = name || 'krakenfiles'
    } catch (directError) {
      if (/captcha|turnstile/i.test(directError.message)) throw directError
      const res = await download(url, { mode: 'video' })
      buffer = fs.readFileSync(res.path)
      removeFile(res.path)
      fileName = `krakenfiles.${res.ext}`
    }

    if (!/\.[a-z0-9]{2,5}$/i.test(fileName)) fileName = `${fileName}.bin`

    await conn.sendMessage(m.chat, {
      document: buffer,
      fileName,
      mimetype: lookup(fileName) || 'application/octet-stream',
      caption: `乂 KRAKENFILES 乂\n\n✩ Archivo » ${fileName}\n✩ Peso » ${(buffer.length / 1048576).toFixed(2)} MB`,
    }, { quoted: m })

    try { await m.react(global.done) } catch {}
  } catch (e) {
    try { await m.react(global.error) } catch {}
    throw `⚠︎ Error: ${e.message}`
  }
}

handler.help = ['krakenfiles <url>', 'kfiles <url>']
handler.tags = ['downloader']
handler.command = ['kfiles', 'kf', 'krakenfiles']
handler.limit = true

export default handler
