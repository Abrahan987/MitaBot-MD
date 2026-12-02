import { spawn, spawnSync } from 'child_process'
import fs from 'fs'
import os from 'os'
import path from 'path'

const TMP_ROOT = path.join(process.cwd(), 'tmp')
const DEFAULT_TIMEOUT = 180_000
const MAX_VIDEO_BYTES = 64 * 1024 * 1024
const MAX_AUDIO_BYTES = 24 * 1024 * 1024

let cached = null

function probe(cmd, args) {
  try {
    const r = spawnSync(cmd, args, { encoding: 'utf8', timeout: 20_000 })
    return r.status === 0 ? String(r.stdout || '').trim().split('\n')[0] : null
  } catch {
    return null
  }
}

export function detect() {
  if (cached) return cached
  const envYtdlp = process.env.YTDLP_PATH
  let ytdlp = null
  if (envYtdlp) ytdlp = { cmd: envYtdlp, pre: [] }
  if (!ytdlp) {
    const direct = probe('yt-dlp', ['--version'])
    if (direct) ytdlp = { cmd: 'yt-dlp', pre: [], version: direct }
  }
  if (!ytdlp) {
    for (const python of ['python3', 'python']) {
      const v = probe(python, ['-m', 'yt_dlp', '--version'])
      if (v) { ytdlp = { cmd: python, pre: ['-m', 'yt_dlp'], version: v }; break }
    }
  }
  const ffmpeg = !!probe('ffmpeg', ['-version'])
  const ffprobe = !!probe('ffprobe', ['-version'])
  cached = { ytdlp, ffmpeg, ffprobe }
  return cached
}

export function requireYtdlp() {
  const { ytdlp } = detect()
  if (!ytdlp) {
    throw new Error(
      'Falta yt-dlp en el servidor. Instálalo con: python3 -m pip install -U yt-dlp\n' +
      'En Termux: pkg install python && pip install -U yt-dlp'
    )
  }
  return ytdlp
}

export function status() {
  const d = detect()
  return {
    ytdlp: d.ytdlp ? d.ytdlp.version || 'ok' : null,
    ffmpeg: d.ffmpeg,
    ffprobe: d.ffprobe,
  }
}

function run(args, { timeout = DEFAULT_TIMEOUT } = {}) {
  const { cmd, pre } = requireYtdlp()
  return new Promise((resolve, reject) => {
    const child = spawn(cmd, [...pre, ...args], { stdio: ['ignore', 'pipe', 'pipe'] })
    let stdout = ''
    let stderr = ''
    const timer = setTimeout(() => {
      child.kill('SIGKILL')
      reject(new Error('La descarga tardó demasiado y fue cancelada.'))
    }, timeout)
    child.stdout.on('data', d => { stdout += d })
    child.stderr.on('data', d => { stderr += d })
    child.on('error', err => { clearTimeout(timer); reject(err) })
    child.on('close', code => {
      clearTimeout(timer)
      if (code === 0) resolve(stdout)
      else reject(new Error(cleanError(stderr) || `yt-dlp terminó con código ${code}`))
    })
  })
}

function cleanError(stderr = '') {
  const line = stderr.split('\n').map(l => l.trim()).filter(l => l.startsWith('ERROR:')).pop()
  if (!line) return ''
  const msg = line
    .replace(/^ERROR:\s*/, '')
    .replace(/^\[[^\]]+\]\s*[^:]*:\s*/, '')
    .replace(/Use --cookies.*$/i, '')
    .slice(0, 300)

  if (/sign in to confirm|not a bot|confirm you.re not a bot/i.test(msg)) {
    return 'YouTube pidió verificación anti-bot. Coloca tus cookies en ./cookies.txt (o define YT_COOKIES=/ruta/cookies.txt) y reinicia el bot.'
  }
  if (/video unavailable|not available/i.test(msg)) {
    return 'El video no está disponible en este servidor (puede ser privado, de pago o bloqueado por región).'
  }
  if (/private|login|log in/i.test(msg)) {
    return 'El contenido es privado o requiere iniciar sesión.'
  }
  return msg
}

function proxyArgs() {
  const proxy = process.env.YT_PROXY || process.env.HTTPS_PROXY || process.env.HTTP_PROXY
  return proxy ? ['--proxy', proxy] : []
}

function cookieArgs() {
  const env = process.env.YT_COOKIES
  const local = path.join(process.cwd(), 'cookies.txt')
  const file = env || (fs.existsSync(local) ? local : null)
  return file && fs.existsSync(file) ? ['--cookies', file] : []
}

const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms))

function tempDir() {
  fs.mkdirSync(TMP_ROOT, { recursive: true })
  return fs.mkdtempSync(path.join(TMP_ROOT, 'dl-'))
}

function findOutput(dir) {
  const files = fs.readdirSync(dir)
    .map(name => path.join(dir, name))
    .filter(f => fs.statSync(f).isFile() && !/\.(part|ytdl|temp)$/i.test(f))
    .sort((a, b) => fs.statSync(b).size - fs.statSync(a).size)
  return files[0] || null
}

export function removeFile(file) {
  if (!file) return
  try { fs.rmSync(file, { force: true }) } catch {}
  try { fs.rmdirSync(path.dirname(file), { recursive: false }) } catch {}
}

export async function info(url) {
  const out = await run(['-J', '--no-warnings', '--no-playlist', '--socket-timeout', '20', ...cookieArgs(), ...proxyArgs(), url])
  const data = JSON.parse(out)
  if (data._type === 'playlist' && data.entries?.length) return data.entries[0]
  return data
}

export async function search(query, { limit = 1 } = {}) {
  const out = await run([
    '-J', '--no-warnings', '--flat-playlist', '--socket-timeout', '20', ...cookieArgs(), ...proxyArgs(),
    `ytsearch${limit}:${query}`,
  ])
  const data = JSON.parse(out)
  const entries = (data.entries || []).filter(Boolean)
  if (!entries.length) throw new Error('No se encontraron resultados.')
  return entries.map(e => ({
    url: e.url || e.webpage_url || (e.id ? `https://www.youtube.com/watch?v=${e.id}` : null),
    title: e.title,
    duration: e.duration,
    thumbnail: e.thumbnails?.at(-1)?.url || e.thumbnail,
    uploader: e.uploader || e.channel,
  }))
}

export async function download(url, { mode = 'video', quality = 720, audioFormat = 'm4a' } = {}) {
  const { ffmpeg } = detect()
  const dir = tempDir()
  const limit = mode === 'audio' ? MAX_AUDIO_BYTES : MAX_VIDEO_BYTES
  const convert = mode === 'audio' && ffmpeg && ['mp3', 'opus'].includes(audioFormat)
  const format = mode === 'audio'
    ? convert
      ? ['-f', 'bestaudio/b', '-x', '--audio-format', audioFormat, '--audio-quality', '128K']
      : ['-f', 'bestaudio[ext=m4a]/bestaudio[ext=webm]/bestaudio/b']
    : ffmpeg
      ? ['-f', `bv*[height<=${quality}][ext=mp4]+ba[ext=m4a]/b[ext=mp4][height<=${quality}]/bv*[height<=${quality}]+ba/b[height<=${quality}]/b`, '--merge-output-format', 'mp4']
      : ['-f', `b[ext=mp4][height<=${quality}]/b[height<=${quality}]/b`]

  const args = [
    '--no-warnings', '--no-playlist', '--no-progress', '--no-mtime',
    '--restrict-filenames', '--socket-timeout', '20', ...cookieArgs(), ...proxyArgs(),
    '--max-filesize', String(limit),
    ...format,
    '-o', path.join(dir, 'media.%(ext)s'),
    url,
  ]

  let lastError = null
  const clients = url.includes('youtube.com') || url.includes('youtu.be') ? [null, 'android_vr', 'tv_embedded', 'android', 'ios'] : [null]
  for (const [index, client] of clients.entries()) {
    try {
      await run(client ? [...args, '--extractor-args', `youtube:player_client=${client}`] : args)
      lastError = null
      break
    } catch (err) {
      lastError = err
      for (const f of fs.readdirSync(dir)) fs.rmSync(path.join(dir, f), { force: true })
      const retryable = /unavailable|not available|sign in|403|429|player/i.test(err.message)
      if (!retryable) break
      // YouTube limita por ráfagas: esperar antes de reintentar con otro cliente.
      if (index < clients.length - 1 && /403|429/i.test(err.message)) await sleep(2000)
    }
  }
  if (lastError) {
    removeFile(path.join(dir, 'media.mp4'))
    throw lastError
  }

  const file = findOutput(dir)
  if (!file) {
    removeFile(path.join(dir, 'media.mp4'))
    throw new Error('No se pudo generar el archivo.')
  }
  const size = fs.statSync(file).size
  if (size > limit) {
    removeFile(file)
    throw new Error(`El archivo supera el límite permitido (${Math.round(limit / 1048576)} MB).`)
  }
  return { path: file, size, ext: path.extname(file).slice(1).toLowerCase(), dir }
}

export function readAndClean(result) {
  const buffer = fs.readFileSync(result.path)
  removeFile(result.path)
  return buffer
}
