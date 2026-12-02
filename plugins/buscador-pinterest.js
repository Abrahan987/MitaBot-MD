import axios from 'axios'
import fetch from 'node-fetch'

const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'

// Busca imágenes HD (prioriza Pinterest cuando aparece en los resultados).
export async function imageSearch(query, limit = 6) {
  const res = await fetch(`https://www.bing.com/images/search?q=${encodeURIComponent(query)}&first=1&form=HDRSC2`, {
    headers: { 'User-Agent': UA, 'Accept-Language': 'es-ES,es;q=0.9,en;q=0.8' },
    timeout: 25000,
  })
  if (!res.ok) throw new Error(`Búsqueda de imágenes respondió ${res.status}.`)
  const html = await res.text()

  const urls = [...html.matchAll(/murl&quot;:&quot;(.+?)&quot;/g)].map(m => m[1].replace(/\\u002F/g, '/'))
  const unique = [...new Set(urls)].filter(u => /^https?:\/\//.test(u) && /\.(jpe?g|png|webp)(\?|$)/i.test(u))
  const pinterest = unique.filter(u => /pinimg\.com/i.test(u))

  return (pinterest.length >= 3 ? pinterest : unique).slice(0, limit)
}

const handler = async (m, { conn, text, usedPrefix, command }) => {
  if (!text) return conn.reply(m.chat, `${global.emoji} Ingresa lo que deseas buscar.\n\n*Ejemplo:*\n${usedPrefix + command} paisajes hd`, m)

  try { await m.react('⏳') } catch {}
  await conn.reply(m.chat, `${global.emoji2} Buscando imágenes, espera un momento...`, m)

  try {
    const images = await imageSearch(`${text} hd`)
    if (!images.length) throw new Error('No se encontraron imágenes.')

    for (const url of images) {
      await conn.sendMessage(m.chat, { image: { url }, caption: `${global.emoji3} ${text}` }, { quoted: m })
    }
    try { await m.react('✅') } catch {}
  } catch (e) {
    console.error('[pinterest]', e)
    try { await m.react('❌') } catch {}
    await conn.reply(m.chat, `${global.msm} Error: ${e.message}`, m)
  }
}

handler.help = ['pinterest <búsqueda>']
handler.tags = ['buscador']
handler.command = ['pinterest', 'pin']
handler.limit = true

export default handler
