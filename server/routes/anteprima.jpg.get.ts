import { sharePreview } from '../services/photos'

/** Immagine dei link condivisi: WhatsApp e gli altri vogliono un JPEG orizzontale e leggero. */
export default defineEventHandler(async (event) => {
  const { coverId, logoId, theme } = requireRestaurant(event)
  const image = await sharePreview(useRuntimeConfig(event).dataDir, { coverId, logoId, background: theme.colors.background })
  if (!image) throw createError({ statusCode: 404, statusMessage: 'Not Found' })
  setResponseHeaders(event, { 'Content-Type': 'image/jpeg', 'Cache-Control': 'public, max-age=86400' })
  return image
})
