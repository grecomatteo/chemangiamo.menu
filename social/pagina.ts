/** Disegna nella pagina una slide o un istante di video. La guida crea.mjs. */
import { teasers } from './attesa'
import { launch } from './calendario'
import { posts as ready } from './post'
import { proposals } from './proposte'
import { singles, variants } from './varianti'
import { frame, setFilm, setLevels, videos } from './video'

const posts = { ...ready, ...launch, ...teasers, ...proposals, ...variants }
const sheet = document.querySelector('#foglio')!
async function draw(html: string) {
  sheet.innerHTML = html
  await Promise.all([...sheet.querySelectorAll('img')].map(image => image.decode()))
}
Object.assign(window, {
  posts, videos, setFilm, setLevels,
  drawSlide: (name: string, slide: number) => draw(posts[name]![slide]!),
  singles, drawSingle: (name: string) => draw(singles[name]!),
  drawFrame: (name: string, time: number) => draw(frame(name, time)),
  loadFonts: async () => {
    await draw('<div class="row">A</div><p>A</p>')
    await document.fonts.ready
  },
})
