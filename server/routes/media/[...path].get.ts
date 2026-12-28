import { createReadStream } from 'node:fs'
import { stat } from 'node:fs/promises'
import { join } from 'node:path'

const PHOTO = /^foto\/[0-9a-f-]{36}-(480|960|1600)\.webp$/
const FONT = /^font\/[0-9a-f-]{36}\.woff2$/

/** Foto e font dei clienti. I nomi non si riusano mai, quindi il browser può tenerli per sempre. */
export default defineEventHandler(async (event) => {
  const path = getRouterParam(event, 'path') ?? ''
  const type = PHOTO.test(path) ? 'image/webp' : FONT.test(path) ? 'font/woff2' : null
  const file = join(useRuntimeConfig(event).dataDir, path)
  const info = type ? await stat(file).catch(() => null) : null
  if (!type || !info) throw createError({ statusCode: 404, statusMessage: 'Not Found' })
  setResponseHeaders(event, {
    'Content-Type': type,
    'Content-Length': info.size,
    'Cache-Control': 'public, max-age=31536000, immutable',
  })
  return sendStream(event, createReadStream(file))
})
