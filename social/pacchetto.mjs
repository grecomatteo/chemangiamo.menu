/* Esporta i loghi in ogni colore e gli adesivi di Mo, in SVG e PNG trasparenti, dentro social/.uscita/pacchetto. */
import { mkdirSync, writeFileSync } from 'node:fs'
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
