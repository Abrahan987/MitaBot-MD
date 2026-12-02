# 🌟 Mita Bot MD 🌟

<p align="center">
  <img src="https://files.catbox.moe/uomr24.jpg" alt="MitaBot MD Logo" width="600"/>
</p>

<p align="center">
  <a href="https://github.com/jonathanggg">
    <img src="http://readme-typing-svg.herokuapp.com?color=6A0DAD&size=26&center=true&vCenter=true&width=500&lines=✨+Mita+Bot+MD;⚡+Powering+Your+WhatsApp+Experience;🌟+Deja+Tu+Estrella+En+El+Repo" alt="Header Typing SVG">
  </a>
</p>

> **🚀 Creado por JonathanG and Mancos y Asociados| 🔥 Deja tu estrellita en el repositorio  | 💜 Cuidate**

---

# <p align="center"><img src="https://files.catbox.moe/1d1nyg.jpg" width="400" height="400" alt="MITA"/></p>

<p align="center">
<img src="https://raw.githubusercontent.com/Platane/snk/output/github-contribution-grid-snake.svg" style="width: 100%;">
</p>

<div align="center">
  

```
██╗    ██╗   ███████╗██╗      ██████╗     ██████╗    ███╗   ███╗      ███████╗
██║    ██║   ██╔════╝██║     ██╔════╝    ██╔═══██╗  ████╗ ████     ║██╔════╝
██║ █╗ ██║  █████╗   ██║     ██║            ██║   ██║    ██╔████╔██    ║█████╗
██║███╗██  ║██╔══╝  ██║     ██║            ██║   ██║    ██║╚██╔╝██    ║██╔══╝
╚███╔███╔╝ ███████╗███████╗╚██████╗╚██████╔╝   ██║ ╚═╝ ██     ║███████╗
╚══╝╚══╝  ╚══════╝╚══════╝ ╚═════╝  ╚═════╝      ╚═╝     ╚═╝     ╚══════╝
```
</div>

<div align="center">

   ❤️   
  ❤️❤️  
 ❤️❤️❤️ 
❤️❤️❤️❤️
 ❤️❤️❤️ 
  ❤️❤️  
   ❤️   

</div>

### `—◉ CANALES OFICIALES`

<a href="https://whatsapp.com/channel/0029VbAt0n3It5rv4WOUcH00" target="blank"><img src="https://img.shields.io/badge/CANAL_UPDATES_MITA-25D366?style=for-the-badge&logo=whatsapp&logoColor=white" /></a>

<a href="https://chat.whatsapp.com/JnJrquajsdqINd2qE1pV8r?mode=r_c" target="blank"><img src="https://img.shields.io/badge/GRUPO_DEL_BOT-25D366?style=for-the-badge&logo=whatsapp&logoColor=white" /></a>

### `—◉ DESARROLLADORES`

<a href="https://wa.me/50557333744" target="blank"><img src="https://img.shields.io/badge/JonathanG-25D366?style=for-the-badge&logo=whatsapp&logoColor=white" /></a>

<a href="https://wa.me/51941247696" target="blank"><img src="https://img.shields.io/badge/Gabriel-25D366?style=for-the-badge&logo=whatsapp&logoColor=white" /></a>

<a href="https://wa.me/56940429343" target="blank"><img src="https://img.shields.io/badge/Abrahan-25D366?style=for-the-badge&logo=whatsapp&logoColor=white" /></a>

<a href="https://wa.me/51901930696" target="blank"><img src="https://img.shields.io/badge/~ i.amdev.angel.xyz-25D366?style=for-the-badge&logo=whatsapp&logoColor=white" /></a>

<a href="https://wa.me/18293142989" target="blank"><img src="https://img.shields.io/badge/Felix-25D366?style=for-the-badge&logo=whatsapp&logoColor=white" /></a>



### `—◉ VARIABLES DE ENTORNO (OPCIONALES)`

| Variable | Para qué sirve |
| --- | --- |
| `OWNER_NUMBERS` | Números del dueño separados por coma (ej: `5215512345678,50584887870`) |
| `YT_COOKIES` | Ruta a un `cookies.txt` exportado de YouTube. Útil cuando YouTube pide "confirma que no eres un bot" en servidores/VPS |
| `YT_PROXY` | Proxy para las descargas (`http://usuario:pass@ip:puerto`) |
| `YTDLP_PATH` | Ruta manual al binario de `yt-dlp` si no está en el `PATH` |
| `AI_ENDPOINT` / `AI_MODEL` | Endpoint compatible con OpenAI para los comandos de IA |

> El bot detecta `yt-dlp` como binario, como módulo de Python (`python3 -m yt_dlp`) o en la ruta indicada por `YTDLP_PATH`.
> `ffmpeg` es necesario para convertir audio a MP3 y para unir video con audio en HD.

---
## **`👉 Despliegue en SwalloX🚀`**

<a href="https://dash.swallox.com">
  <img width="180px" src="https://files.catbox.moe/ckv6if.jpg"/>
</a>

<details>
 <summary><b>📎 Enlaces Importantes</b></summary>

- **Dashboard:** [`Dash`](https://dash.swallox.com)
- **Panel:** [`Aquí`](https://panel.swallox.com)
- **Canal de WhatsApp:** [`Aquí`](https://whatsapp.com/channel/0029Vb6I6zTEQIanas9U0N2I)

</details>

## **`👉 Instalación en Termux 📱`**

Puedes instalar Mita Bot MD en tu dispositivo Android utilizando Termux. Copia y pega los siguientes comandos uno por uno en tu terminal:

1. **Dar permisos de almacenamiento:**
```bash
termux-setup-storage

```
 2. **Actualizar paquetes:**
```bash
pkg update && pkg upgrade -y

```
 3. **Instalar dependencias necesarias:**
```bash
pkg install -y nodejs-lts git python clang make pkg-config libvips ffmpeg libwebp

```
 4. **Instalar `yt-dlp` (necesario para YouTube, Spotify, TikTok, Instagram y Facebook):**
```bash
pip install -U yt-dlp

```
 5. **Configurar variables de entorno (Importante para evitar errores con Sharp):**
```bash
export GYP_DEFINES="android_ndk_path=''"

```
```bash
echo 'export GYP_DEFINES="android_ndk_path=\"\""' >> ~/.bashrc

```
 6. **Clonar el repositorio:**
```bash
git clone https://github.com/jonathanggg/MitaBot-MD.git Mita

```
 7. **Entrar a la carpeta del bot:**
```bash
cd Mita

```
 8. **Instalar los módulos de Node.js:**
```bash
npm i

```
 9. **Instalar Sharp para procesar imágenes (optimizado para Android/Termux):**
```bash
npm install --cpu=wasm32 sharp

```
```bash
npm install @img/sharp-wasm32

```
 10. **Iniciar el bot:**
```bash
npm start

```
