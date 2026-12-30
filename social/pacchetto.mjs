/* Esporta i loghi in ogni colore, le pose di Mo e gli adesivi con il bordo, dentro social/.uscita/pacchetto. Prima va lanciato crea.mjs, che prepara la pagina. */
import { mkdirSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'
import { build } from 'esbuild'
import sharp from 'sharp'

const out = fileURLToPath(new URL('.uscita/', import.meta.url))
await build({ entryPoints: [fileURLToPath(new URL('varianti.ts', import.meta.url))], bundle: true, format: 'esm', loader: { '.svg': 'text' }, outfile: `${out}varianti.mjs`, logLevel: 'warning' })
const { FLAVORS, STICKERS, logoSvg, stickerSvg } = await import(`${out}varianti.mjs`)

async function save(folder, name, svg, width) {
  mkdirSync(`${out}pacchetto/${folder}`, { recursive: true })
  writeFileSync(`${out}pacchetto/${folder}/${name}.svg`, svg)
  const own = Number(/viewBox="0 0 (\d+)/.exec(svg)[1])
  await sharp(Buffer.from(svg), { density: 72 * width / own }).resize(width).png().toFile(`${out}pacchetto/${folder}/${name}.png`)
}
const inks = { nero: '#15120e', giallo: '#ffcd12', bianco: '#ffffff', ...Object.fromEntries(Object.entries(FLAVORS).slice(3).map(([name, [, ink]]) => [`per-fondo-${name.toLowerCase()}`, ink])) }
await Promise.all([
  ...Object.entries(inks).flatMap(([name, ink]) => [save('scritta', name, logoSvg('scritta', ink), 4000), save('blocco', name, logoSvg('blocco', ink), 3000)]),
  ...Object.entries(STICKERS).flatMap(([name, pose]) => [save('mo-nero', name, stickerSvg(pose, '#15120e'), 2000), save('mo-giallo', name, stickerSvg(pose, '#ffcd12'), 2000)]),
])

// Gli adesivi con il bordo bianco: PNG trasparenti da 2160 px, buoni per le storie e per la stampa.
const { chromium } = createRequire(import.meta.url)('playwright')
const browser = await chromium.launch({ args: ['--allow-file-access-from-files'] })
const page = await browser.newPage({ viewport: { width: 1080, height: 1080 }, deviceScaleFactor: 2 })
await page.goto(new URL('pagina.html', import.meta.url).href)
await page.evaluate(() => window.loadFonts())
mkdirSync(`${out}pacchetto/adesivi`, { recursive: true })
for (const name of await page.evaluate(() => Object.keys(window.singles))) {
  await page.evaluate(name => window.drawSingle(name), name)
  writeFileSync(`${out}pacchetto/adesivi/${name}.png`, await page.screenshot({ omitBackground: true }))
}
await browser.close()
