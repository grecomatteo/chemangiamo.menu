/* Dagli SVG ricava i PNG. Senza argomenti rifà quelli del logo; con un file e una larghezza converte solo quello. */
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const [file, size] = process.argv.slice(2)
const logo = name => fileURLToPath(new URL(`../public/marchio/${name}`, import.meta.url))
const images = file
  ? [[file, file.replace(/svg$/, 'png'), Number(size)]]
  : [
      ['icona-app', 'icona-app-180', 180],
      ['icona-app', 'icona-app-512', 512],
      ['icona-browser', 'icona-browser-48', 48],
      ['profilo-social', 'profilo-social', 1080],
      ['anteprima', 'anteprima', 1200],
    ].map(([svg, png, width]) => [logo(`${svg}.svg`), logo(`${png}.png`), width])
for (const [svg, png, width] of images) {
  await sharp(svg, { density: 300 }).resize(width).png({ palette: true }).toFile(png)
}
