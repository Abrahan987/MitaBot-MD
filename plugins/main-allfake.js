import pkg from '@whiskeysockets/baileys'
import fs from 'fs'
import fetch from 'node-fetch'
import axios from 'axios'
import moment from 'moment-timezone'
const { generateWAMessageFromContent, prepareWAMessageMedia, proto } = pkg

const CANAL = 'https://whatsapp.com/channel/0029VbAt0n3It5rv4WOUcH00'
const GIT = 'https://github.com/jonathanggg'
const GITHUB = 'https://github.com/jonathanggg/MitaBot-MD'
const CORREO = 'jg4824261@gmail.com'

const pickRandom = list => list[Math.floor(Math.random() * list.length)]

global.getBuffer = global.getBuffer || async function getBuffer(url, options = {}) {
  const res = await axios({
    method: 'get',
    url,
    headers: { DNT: 1, 'User-Agent': 'GoogleBot', 'Upgrade-Insecure-Request': 1 },
    ...options,
    responseType: 'arraybuffer',
  })
  return res.data
}

// Valores estáticos: se calculan una sola vez, no en cada mensaje.
let staticReady = false
function initStatic(conn) {
  if (staticReady) return
  staticReady = true
  try {
    global.creador = 'Wa.me/50557333744'
    global.ofcbot = conn?.user?.jid ? conn.user.jid.split('@')[0] : ''
    global.namechannel = ' MitaBot :D '
    global.namechannel2 = '☁︎ Novedades sobre Mita 🌷'
    global.namegrupo = '😍 MitaBot MD 😍'
    global.namecomu = ' 𝙳𝚝𝚘𝚍𝟷𝙿𝚘𝚌𝚘 • ᥴ᥆mᥙᥒі𝗍ᥡ '
    global.listo = '*listo 😘*'
    global.canalIdM = ['120363417289452573@newsletter', '120363368618055639@newsletter']
    global.canalNombreM = ['MitaBot-MD🙃', ' Novedades Sobre Mis Bots🔥']
    const i = Math.floor(Math.random() * global.canalIdM.length)
    global.channelRD = { id: global.canalIdM[i], name: global.canalNombreM[i] }
    global.redes = pickRandom([CANAL, CANAL, GIT, GITHUB, CORREO])
    global.icono = pickRandom(['https://tinyurl.com/285a5ejf'])
    global.rcanal = {
      contextInfo: {
        isForwarded: true,
        forwardedNewsletterMessageInfo: {
          newsletterJid: global.channelRD.id,
          serverMessageId: 100,
          newsletterName: global.channelRD.name,
        },
        externalAdReply: {
          showAdAttribution: true,
          title: global.packname,
          body: global.dev,
          mediaUrl: null,
          description: null,
          previewType: 'PHOTO',
          thumbnailUrl: global.icono,
          sourceUrl: global.redes,
          mediaType: 1,
          renderLargerThumbnail: false,
        },
      },
    }
  } catch (e) {
    console.error('[main-allfake] initStatic:', e.message)
  }
}

async function loadIcon() {
  if (global.icons) return
  try {
    const db = JSON.parse(fs.readFileSync('./src/database/db.json', 'utf8'))
    const list = db?.links?.imagen || []
    if (!list.length) return
    const res = await fetch(pickRandom(list))
    global.icons = await res.buffer()
  } catch (e) {
    console.error('[main-allfake] loadIcon:', e.message)
  }
}

var handler = m => m
handler.all = async function (m) {
  initStatic(this)
  await loadIcon()

  global.nombre = m.pushName || 'Anónimo'
  global.taguser = '@' + m.sender.split('@')[0]
  global.readMore = String.fromCharCode(8206).repeat(850)

  const fecha = moment().tz('America/Managua').format('DD/MM/YYYY')
  const tiempo = moment().tz('America/Managua').format('HH:mm:ss')
  global.packsticker = `┊🐋Kenny🧠Mita\n↳https://mancosyasociados.wuaze.com/\n┊👹Info:\n↳https://mancosyasociados.wuaze.com/grupo \n ✦ Fecha: ${fecha}\nⴵ Hora: ${tiempo}`
  global.packsticker2 = `\n👑Bot: @${botname}\n👑Usuario: @${nombre}\n\n${dev}`

  global.fkontak = {
    key: {
      participant: '0@s.whatsapp.net',
      ...(m.chat ? { remoteJid: '6285600793871-1614953337@g.us' } : {}),
    },
    message: {
      contactMessage: {
        displayName: `${global.nombre}`,
        vcard: `BEGIN:VCARD\nVERSION:3.0\nN:XL;${global.nombre},;;;\nFN:${global.nombre},\nitem1.TEL;waid=${m.sender.split('@')[0]}:${m.sender.split('@')[0]}\nitem1.X-ABLabel:Ponsel\nEND:VCARD`,
        jpegThumbnail: null,
        thumbnail: null,
        sendEphemeral: true,
      },
    },
  }

  global.fake = {
    contextInfo: {
      isForwarded: true,
      forwardedNewsletterMessageInfo: {
        newsletterJid: global.channelRD?.id,
        newsletterName: global.channelRD?.name,
        serverMessageId: -1,
      },
    },
    quoted: m,
  }

  if (!global.emojis) {
    global.emojis = pickRandom([global.emoji, global.emoji2, global.emoji3, global.emoji4])
  }
}

export default handler
