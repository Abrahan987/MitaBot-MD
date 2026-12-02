import fs from 'fs'
import axios from 'axios'
import fetch from 'node-fetch'
import { download, removeFile, info } from './ytdlp.js'

const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'

async function viaTikwm(query, count) {
  const res = await axios({
    method: 'POST',
    url: 'https://tikwm.com/api/feed/search',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8',
      Cookie: 'current_language=en',
      'User-Agent': 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/116.0.0.0 Mobile Safari/537.36',
    },
    data: new URLSearchParams({ keywords: query, count: String(count), cursor: '0', HD: '1' }).toString(),
    timeout: 20000,
  })
  const videos = res.data?.data?.videos
  if (!Array.isArray(videos) || !videos.length) throw new Error('tikwm sin resultados')
  return videos.map(v => ({
    title: v.title || 'TikTok',
    videoUrl: v.play?.startsWith('http') ? v.play : `https://tikwm.com${v.play}`,
    pageUrl: v.video_id ? `https://www.tiktok.com/@i/video/${v.video_id}` : null,
    cover: v.cover,
    id: String(v.video_id || ''),
  }))
}

async function viaBing(query, count) {
  const res = await fetch(`https://www.bing.com/videos/search?q=tiktok+${encodeURIComponent(query)}&form=VRFLTR`, {
    headers: { 'User-Agent': UA, 'Accept-Language': 'en-US,en;q=0.9' },
    timeout: 25000,
  })
  if (!res.ok) throw new Error(`Bing respondió ${res.status}`)
  const html = await res.text()
  const urls = [...new Set([...html.matchAll(/https:\/\/www\.tiktok\.com\/@[\w.]+\/video\/\d+/g)].map(m => m[0]))]
  if (!urls.length) throw new Error('Sin resultados de TikTok')

  const out = []
  for (const url of urls.slice(0, count)) {
    try {
      const meta = await info(url)
      if (!meta?.url) continue
      out.push({ title: meta.title || 'TikTok', videoUrl: meta.url, pageUrl: url, cover: meta.thumbnail, id: String(meta.id || '') })
    } catch {}
  }
  if (!out.length) throw new Error('No se pudo resolver ningún video')
  return out
}

export async function searchTikTok(query, count = 5) {
  try {
    return await viaTikwm(query, count)
  } catch {
    return await viaBing(query, count)
  }
}

export async function fetchVideo(item, { quality = 720 } = {}) {
  if (item.pageUrl) {
    const res = await download(item.pageUrl, { mode: 'video', quality })
    const buffer = fs.readFileSync(res.path)
    removeFile(res.path)
    return buffer
  }
  const res = await fetch(item.videoUrl, {
    headers: { 'User-Agent': UA, Referer: 'https://www.tiktok.com/' },
    timeout: 40000,
  })
  if (!res.ok) throw new Error(`La descarga falló (HTTP ${res.status})`)
  return Buffer.from(await res.arrayBuffer())
}

export async function randomTikTok(queries) {
  const list = (Array.isArray(queries) ? queries : [queries])
    .map(q => q.trim())
    .filter(Boolean)
    .sort(() => Math.random() - 0.5)

  for (const query of list) {
    try {
      const videos = await searchTikTok(query, 8)
      if (videos.length) return videos[Math.floor(Math.random() * videos.length)]
    } catch {}
  }
  throw new Error('No se encontró ningún video de TikTok, intenta de nuevo.')
}
