//Recuerda registrarte en https://dash.swallox.com
import { watchFile, unwatchFile } from 'fs' 
import chalk from 'chalk'
import { fileURLToPath } from 'url'
import fs from 'fs'
import cheerio from 'cheerio'
import fetch from 'node-fetch'
import axios from 'axios'
import moment from 'moment-timezone' 

//*─ׄ─ׅ─ׄ─⭒─ׄ─ׅ─ׄ─⭒─ׄ─ׅ─ׄ─⭒─ׄ─ׅ─ׄ─⭒─ׄ─ׅ─ׄ─⭒─ׄ─ׅ─ׄ─*

//BETA: Si quiere evitar escribir el número que será bot en la consola, agregué desde aquí entonces:
//Sólo aplica para opción 2 (ser bot con código  de texto de 8 digitos)
global.botNumber = '' //Ejemplo: 5732000000

//*─ׄ─ׅ─ׄ─⭒─ׄ─ׅ─ׄ─⭒─ׄ─ׅ─ׄ─⭒─ׄ─ׅ─ׄ─⭒─ׄ─ׅ─ׄ─⭒─ׄ─ׅ─ׄ─*

const OWNER_NAMES = {
  '50584887870': '🜲 JonathanG 🜲',
  '51901930696': 'Angelithoxz',
  '56940429343': 'ABRAHAN-M',
}
global.owner = (process.env.OWNER_NUMBERS || Object.keys(OWNER_NAMES).join(','))
  .split(',')
  .map(n => n.trim())
  .filter(Boolean)
  .map(n => [n, OWNER_NAMES[n] || 'Owner', true])
global.mods = []
global.suittag = [global.owner[0][0]]
global.prems = []

// Emojis y textos compartidos por los plugins.
// Antes se definían dentro de plugins/main-allfake.js; si ese plugin fallaba,
// todos los comandos lanzaban "emoji is not defined".
global.rwait = '🕒'
global.done = '✅'
global.error = '✖️'
global.msm = '⚠︎'
global.emoji = '❀'
global.emoji2 = '✧'
global.emoji3 = '✦'
global.emoji4 = '❍'
global.emoji5 = '✰'
global.wait = '❍ Espera un momento.'
global.waitt = global.wait
global.waittt = global.wait
global.waitttt = global.wait

//*─ׄ─ׅ─ׄ─⭒─ׄ─ׅ─ׄ─⭒─ׄ─ׅ─ׄ─⭒─ׄ─ׅ─ׄ─⭒─ׄ─ׅ─ׄ─⭒─ׄ─ׅ─ׄ─*

global.vs = '1.8.2'
global.nameqr = 'MitaBot-MD'
global.namebot = 'MitaBot'
global.sessions = 'Sessions'
global.jadi = 'JadiBots' 
global.mitaJadibts = true

//*─ׄ─ׅ─ׄ─⭒─ׄ─ׅ─ׄ─⭒─ׄ─ׅ─ׄ─⭒─ׄ─ׅ─ׄ─⭒─ׄ─ׅ─ׄ─⭒─ׄ─ׅ─ׄ─*

global.packname = '⪛✰ MitaBot ✰⪜'
global.botname = 'MitaBot-MD'
global.wm = ''
global.author = 'Made With By JonathanG'
global.dev = 'Made With By JonathanG'
global.textbot =  'Mitabot • Made With By JonathanG'
global.etiqueta = 'JonathanG'

//*─ׄ─ׅ─ׄ─⭒─ׄ─ׅ─ׄ─⭒─ׄ─ׅ─ׄ─⭒─ׄ─ׅ─ׄ─⭒─ׄ─ׅ─ׄ─⭒─ׄ─ׅ─ׄ─*

global.moneda = 'Mita Coins'
global.welcom1 = '☟︎︎︎ Edita Con El Comando setwelcome'
global.welcom2 = '☟︎︎︎ Edita Con El Comando setbye'
global.banner = 'https://files.catbox.moe/xr1spw.jpg'
global.avatar = 'https://tinyurl.com/258ghupn'

//*─ׄ─ׅ─ׄ─⭒─ׄ─ׅ─ׄ─⭒─ׄ─ׅ─ׄ─⭒─ׄ─ׅ─ׄ─⭒─ׄ─ׅ─ׄ─⭒─ׄ─ׅ─ׄ─*

global.cn ='https://whatsapp.com/channel/0029VbAt0n3It5rv4WOUcH00';

//*─ׄ─ׅ─ׄ─⭒─ׄ─ׅ─ׄ─⭒─ׄ─ׅ─ׄ─⭒─ׄ─ׅ─ׄ─⭒─ׄ─ׅ─ׄ─⭒─ׄ─ׅ─ׄ─*

global.cheerio = cheerio
global.fs = fs
global.fetch = fetch
global.axios = axios
global.moment = moment   


//*─ׄ─ׅ─ׄ─⭒─ׄ─ׅ─ׄ─⭒─ׄ─ׅ─ׄ─⭒─ׄ─ׅ─ׄ─⭒─ׄ─ׅ─ׄ─⭒─ׄ─ׅ─ׄ─*

let file = fileURLToPath(import.meta.url)
watchFile(file, () => {
  unwatchFile(file)
  console.log(chalk.redBright("Update 'settings.js'"))
  import(`${file}?update=${Date.now()}`)
})
