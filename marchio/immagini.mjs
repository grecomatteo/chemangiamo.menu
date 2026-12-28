/* Dagli SVG del logo ricava i PNG per telefoni e social: node marchio/immagini.mjs */
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const folder = fileURLToPath(new URL('../public/marchio/', import.meta.url))
const images = [
  ['icona-app', 'icona-app-180', 180],
  ['icona-app', 'icona-app-512', 512],
  ['icona-browser', 'icona-browser-48', 48],
  ['profilo-social', 'profilo-social', 1080],
  ['anteprima', 'anteprima', 1200],
]
for (const [svg, png, width] of images) {
  await sharp(`${folder}${svg}.svg`, { density: 300 }).resize(width).png({ palette: true }).toFile(`${folder}${png}.png`)
}
