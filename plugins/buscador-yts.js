import { search } from '../lib/ytdlp.js'

const fmtDuration = (sec) => {
  if (!sec) return 'N/A'
  const s = Number(sec)
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`
}

let handler = async (m, { conn, text, usedPrefix, command }) => {
  if (!text) {
    return conn.reply(m.chat, `${global.emoji} Ingresa lo que quieres buscar en YouTube.\n\n*Ejemplo:*\n${usedPrefix + command} música relajante`, m)
  }

  await conn.reply(m.chat, global.wait, m)

  try {
    const results = await search(text, { limit: 10 })
    if (!results.length) throw new Error('No se encontraron resultados.')

    const list = results.map((v, i) => [
      `「✦」*${i + 1}.* ${v.title}`,
      '',
      `> ☁️ Canal » *${v.uploader || 'Desconocido'}*`,
      `> 🕝 Duración » *${fmtDuration(v.duration)}*`,
      `> 🔗 Enlace » ${v.url}`,
    ].join('\n')).join('\n\n••••••••••••••••••••••••••••••••••••\n\n')

    const teks = `「✦」Resultados de la búsqueda para *<${text}>*\n\n${list}`

    if (results[0].thumbnail) {
      await conn.sendMessage(m.chat, { image: { url: results[0].thumbnail }, caption: teks }, { quoted: m })
    } else {
      await conn.reply(m.chat, teks, m)
    }
  } catch (e) {
    await conn.reply(m.chat, `${global.msm} Error: ${e.message}`, m)
  }
}

handler.help = ['ytsearch <búsqueda>']
handler.tags = ['buscador']
handler.command = ['ytbuscar', 'ytsearch', 'yts', 'search']
handler.limit = true

export default handler
