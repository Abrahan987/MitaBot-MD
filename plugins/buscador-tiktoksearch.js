import fs from 'fs'
import fetch from 'node-fetch'
import { searchTikTok } from '../lib/tiktok.js'
import { download, removeFile } from '../lib/ytdlp.js'
const { proto, generateWAMessageFromContent, generateWAMessageContent } = (await import('@whiskeysockets/baileys')).default

const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'

async function getVideoBuffer(item) {
  if (item.pageUrl) {
    const res = await download(item.pageUrl, { mode: 'video', quality: 360 })
    const buffer = fs.readFileSync(res.path)
    removeFile(res.path)
    return buffer
  }
  const res = await fetch(item.videoUrl, { headers: { 'User-Agent': UA, Referer: 'https://www.tiktok.com/' }, timeout: 40000 })
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  return res.buffer()
}

const handler = async (message, { conn, text, usedPrefix, command }) => {
  if (!text) return conn.reply(message.chat, `${global.emoji} Ingresa lo que deseas buscar en TikTok.\n\n*Ejemplo:*\n${usedPrefix + command} gatos`, message)

  try { await message.react(global.rwait) } catch {}
  await conn.reply(message.chat, `${global.emoji2} Buscando videos, espera un momento...`, message)

  try {
    const results = await searchTikTok(text, 5)
    if (!results.length) throw new Error('No se encontraron videos.')

    const cards = []
    for (const result of results.slice(0, 4)) {
      let videoMessage
      try {
        const buffer = await getVideoBuffer(result)
        if (buffer.length > 12 * 1024 * 1024) continue
        ({ videoMessage } = await generateWAMessageContent({ video: buffer }, { upload: conn.waUploadToServer }))
      } catch {
        continue
      }
      cards.push({
        body: proto.Message.InteractiveMessage.Body.fromObject({ text: result.title || '' }),
        footer: proto.Message.InteractiveMessage.Footer.fromObject({ text: global.dev || 'MitaBot-MD' }),
        header: proto.Message.InteractiveMessage.Header.fromObject({ title: result.title || '', hasMediaAttachment: true, videoMessage }),
        nativeFlowMessage: proto.Message.InteractiveMessage.NativeFlowMessage.fromObject({ buttons: [] }),
      })
    }

    if (!cards.length) throw new Error('No se pudieron preparar los videos.')

    const msg = generateWAMessageFromContent(message.chat, {
      viewOnceMessage: {
        message: {
          messageContextInfo: { deviceListMetadata: {}, deviceListMetadataVersion: 2 },
          interactiveMessage: proto.Message.InteractiveMessage.fromObject({
            body: proto.Message.InteractiveMessage.Body.create({ text: `${global.emoji} Resultado de: ${text}` }),
            footer: proto.Message.InteractiveMessage.Footer.create({ text: '⪛✰ Tiktok - Búsquedas ✰⪜' }),
            header: proto.Message.InteractiveMessage.Header.create({ hasMediaAttachment: false }),
            carouselMessage: proto.Message.InteractiveMessage.CarouselMessage.fromObject({ cards }),
          }),
        },
      },
    }, { quoted: message })

    await conn.relayMessage(message.chat, msg.message, { messageId: msg.key.id })
    try { await message.react('✅') } catch {}
  } catch (e) {
    console.error('[tiktoksearch]', e)
    try { await message.react('❌') } catch {}
    await conn.reply(message.chat, `${global.msm} Error: ${e.message}`, message)
  }
}

handler.help = ['tiktoksearch <búsqueda>']
handler.tags = ['buscador']
handler.command = ['tiktoksearch', 'ttsearch']
handler.limit = true

export default handler
