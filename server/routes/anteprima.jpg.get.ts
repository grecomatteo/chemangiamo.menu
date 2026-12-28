import { restaurantPreview } from '../services/preview'

/** Immagine dei link condivisi: WhatsApp e gli altri vogliono un JPEG orizzontale e leggero. */
export default defineEventHandler(async (event) => {
  const fonts = useStorage('assets:font')
  const image = await restaurantPreview(requireRestaurant(event), useRuntimeConfig(event).dataDir,
    async file => Buffer.from(await fonts.getItemRaw(file) as Uint8Array))
  const cache = getQuery(event).v ? 'public, max-age=31536000, immutable' : 'no-cache'
  setResponseHeaders(event, { 'Content-Type': 'image/jpeg', 'Cache-Control': cache })
  return image
})
