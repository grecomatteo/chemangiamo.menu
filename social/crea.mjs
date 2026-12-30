/*
 * Crea post e video in social/.uscita. Servono playwright con chromium e, per i video, ffmpeg.
 *
 *   node social/crea.mjs                  tutto
 *   node social/crea.mjs 02               solo ciò che comincia con 02
 *   node social/crea.mjs 03 prova         un foglio di fotogrammi, per controllare in fretta
 *   node social/crea.mjs 12 voci          solo i tempi delle voci, che servono alle scene in tre dimensioni di mondo/
 */
import { execFileSync, spawn } from 'node:child_process'
import { once } from 'node:events'
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'
import { build } from 'esbuild'
import sharp from 'sharp'
import { soundtrack } from './suono.mjs'

const { chromium } = createRequire(import.meta.url)('playwright')
const here = path => fileURLToPath(new URL(path, import.meta.url))
const out = here('.uscita/')
const [only = '', mode = ''] = process.argv.slice(2)
const FPS = 30
const TABS = 4

mkdirSync(out, { recursive: true })
await build({ entryPoints: [here('pagina.ts')], bundle: true, loader: { '.svg': 'text' }, outfile: `${out}pagina.js`, logLevel: 'warning' })
const browser = await chromium.launch({ args: ['--allow-file-access-from-files'] })
async function open(height) {
  const page = await browser.newPage({ viewport: { width: 1080, height } })
  page.on('pageerror', error => console.error(error.message))
  await page.goto(new URL('pagina.html', import.meta.url).href)
  await page.evaluate(() => window.loadFonts())
  return page
}
const shot = page => page.screenshot({ type: 'jpeg', quality: 94 })
async function sheet(name, images, width, columns) {
  const small = await Promise.all(images.map(image => sharp(image).resize(width).toBuffer({ resolveWithObject: true })))
  const height = small[0].info.height
  await sharp({ create: { width: columns * (width + 12), height: Math.ceil(small.length / columns) * (height + 12), channels: 3, background: '#8a8479' } })
    .composite(small.map(({ data }, i) => ({ input: data, left: (i % columns) * (width + 12), top: Math.floor(i / columns) * (height + 12) })))
    .jpeg({ quality: 88 }).toFile(`${out}${name}-foglio.jpg`)
}

/** Prende una battuta registrata da voci/ e la porta allo stesso volume delle altre. */
const takes = JSON.parse(readFileSync(here('voci/battute.json'), 'utf8'))
function take({ take: name, from = 0, to = Infinity }) {
  const raw = execFileSync('ffmpeg', ['-v', 'error', '-i', here(`voci/${name}.mp3`), '-af', 'highpass=f=80,acompressor=threshold=-20dB:ratio=2.5:attack=5:release=90', '-f', 'f32le', '-ar', '48000', '-ac', '1', '-'], { maxBuffer: 1e8 })
  const samples = new Float32Array(raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.length)).slice(Math.round(from * 48000), to * 48000)
  const loud = samples.filter(value => Math.abs(value) > 0.02)
  const gain = 0.2 / Math.sqrt(loud.reduce((sum, value) => sum + value * value, 0) / loud.length)
  const fade = 480
  samples.forEach((value, i) => { samples[i] = Math.tanh(value * gain) * 0.95 * Math.min(1, i / fade, (samples.length - i) / fade) })
  return { samples, words: takes[name].filter(([, start]) => start >= from && start < to).map(([word, start, end]) => [word, start - from, end - from]) }
}

/** Registra le battute con voce.py (una volta sola: quelle già fatte si riusano) e misura quanto è forte la voce a ogni fotogramma. */
function record(lines) {
  const files = lines.filter(line => line.say).map(({ who, say, speed = 1 }) => ({ who, say, speed, file: `${out}voci/${createHash('sha1').update(JSON.stringify([who, say, speed, readFileSync(here('voce.py'), 'utf8')])).digest('hex').slice(0, 12)}.f32` }))
  const missing = files.filter(({ file }) => !existsSync(file))
  mkdirSync(`${out}voci`, { recursive: true })
  if (missing.length) execFileSync(process.env.VOCE_PYTHON ?? 'python3', [here('voce.py')], { input: JSON.stringify(missing), stdio: ['pipe', 'inherit', 'inherit'] })
  return lines.map((spoken, i) => {
    const { at, who, say } = spoken
    const read = () => { const data = readFileSync(files.find(file => file.who === who && file.say === say).file); return { samples: new Float32Array(data.buffer.slice(data.byteOffset, data.byteOffset + data.length)) } }
    const { samples, words } = spoken.take ? take(spoken) : read()
    const level = Array.from({ length: Math.ceil(samples.length / 1600) }, (_, n) => {
      const part = samples.subarray(n * 1600, n * 1600 + 1600)
      return Math.min(1, Math.sqrt(part.reduce((sum, value) => sum + value * value, 0) / part.length) * 4.5)
    })
    const to = at + samples.length / 48000
    if (lines[i + 1] && to > lines[i + 1].at) console.warn(`La battuta «${say ?? spoken.take}» finisce a ${to.toFixed(2)} s, dopo l'inizio della prossima.`)
    return { at, samples, line: { who, from: at, to, level, words } }
  })
}

const page = await open(1350)
const { posts, videos } = await page.evaluate(() => ({ posts: Object.entries(window.posts).map(([name, slides]) => [name, slides.length]), videos: Object.entries(window.videos).map(([name, video]) => [name, JSON.parse(JSON.stringify(video))]) }))
for (const [name, count] of posts.filter(([name]) => name.startsWith(only))) {
  const images = []
  await page.setViewportSize({ width: 1080, height: name.endsWith('-storia') ? 1920 : 1350 })
  for (let slide = 0; slide < count; slide++) {
    await page.evaluate(([name, slide]) => window.drawSlide(name, slide), [name, slide])
    images.push(await shot(page))
    writeFileSync(`${out}${name}${count > 1 ? `-${slide + 1}` : ''}.jpg`, images.at(-1))
  }
  if (count > 1) await sheet(name, images, 400, 4)
  console.log(name)
}
await page.close()

for (const [name, video] of videos.filter(([name]) => name.startsWith(only))) {
  const voices = video.voice ? record(video.voice) : []
  if (mode === 'voci') {
    mkdirSync(`${out}mondo/${name.slice(3)}`, { recursive: true })
    writeFileSync(`${out}mondo/${name.slice(3)}/voci.json`, JSON.stringify(voices.map(({ line }) => line)))
    continue
  }
  const tabs = await Promise.all(Array.from({ length: TABS }, () => open(1920)))
  await Promise.all(tabs.map(tab => tab.evaluate(([name, lines]) => window.setLevels(name, lines), [name, voices.map(({ line }) => line)])))
  const film = `${out}mondo/${name.slice(3)}/indice.json`
  if (existsSync(film)) await Promise.all(tabs.map(tab => tab.evaluate(([name, film]) => window.setFilm(name, film), [name.slice(3), JSON.parse(readFileSync(film, 'utf8'))])))
  const draw = async (tab, time) => {
    await tab.evaluate(([name, time]) => window.drawFrame(name, time), [name, time])
    return shot(tab)
  }
  if (mode === 'prova') {
    const step = video.length < 6 ? 0.25 : 0.5
    const times = Array.from({ length: Math.floor(video.length / step) }, (_, i) => i * step + 0.1)
    const images = []
    for (let i = 0; i < times.length; i += TABS) images.push(...await Promise.all(times.slice(i, i + TABS).map((time, tab) => draw(tabs[tab], time))))
    await sheet(name, images, 240, 9)
  }
  else {
    writeFileSync(`${out}${name}.wav`, soundtrack(video, voices))
    const encoder = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-', '-i', `${out}${name}.wav`,
      '-vf', 'scale=in_range=pc:out_range=tv:out_color_matrix=bt709,format=yuv420p', '-c:v', 'libx264', '-crf', '17', '-preset', 'medium', '-color_range', 'tv', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709',
      // Il volume che si aspettano Instagram e TikTok: più basso, il video sembra spento accanto agli altri.
      '-af', 'loudnorm=I=-14:TP=-1.5:LRA=7', '-ar', '48000', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', '-shortest', `${out}${name}.mp4`], { stdio: ['pipe', 'inherit', 'inherit'] })
    const total = video.length * FPS
    for (let i = 0; i < Math.round(total); i += TABS) {
      const images = await Promise.all(tabs.slice(0, total - i).map((tab, n) => draw(tab, (i + n) / FPS)))
      for (const image of images) if (!encoder.stdin.write(image)) await once(encoder.stdin, 'drain')
    }
    encoder.stdin.end()
    await once(encoder, 'close')
  }
  await Promise.all(tabs.map(tab => tab.close()))
  console.log(name)
}
await browser.close()
