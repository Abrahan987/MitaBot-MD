import { randomTikTok } from '../lib/tiktok.js'

const QUERIES = ['story wa', 'story sad', 'video fun', 'story galau', 'story sindiran', 'video viral', 'gatos', 'memes']

let handler = async (m, { conn }) => {
  await m.reply(global.wait)

  try {
    const query = QUERIES[Math.floor(Math.random() * QUERIES.length)]
    const video = await randomTikTok(query)

    await conn.sendMessage(m.chat, {
      video: { url: video.videoUrl },
      caption: `${global.emoji} ${video.title || 'TikTok random'}`,
    }, { quoted: m })
  } catch (e) {
    console.error('[ttrandom]', e)
    await m.reply(`${global.error} No se pudo obtener el video.`)
  }
}

handler.help = ['tiktokrandom']
handler.tags = ['descargas']
handler.command = ['ttrandom', 'tiktokrandom']
handler.limit = true
handler.group = true
handler.coin = 2

export default handler
