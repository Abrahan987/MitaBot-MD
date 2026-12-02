import { searchTikTok, fetchVideo } from '../lib/tiktok.js'
const { proto, generateWAMessageFromContent, generateWAMessageContent } = (await import('@whiskeysockets/baileys')).default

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
        const buffer = await fetchVideo(result, { quality: 360 })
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
