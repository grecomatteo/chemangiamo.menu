/**
 * Rimpicciolisce la foto nel telefono prima di inviarla: con poca rete il caricamento passa
 * da 5-10 MB a meno di uno. Se il browser non ci riesce si invia l'originale.
 */
export async function shrinkPhoto(file: File, max = 2000): Promise<Blob> {
  if (file.size < 600_000) return file
  try {
    const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' })
    const scale = Math.min(1, max / Math.max(bitmap.width, bitmap.height))
    const canvas = document.createElement('canvas')
    canvas.width = Math.round(bitmap.width * scale)
    canvas.height = Math.round(bitmap.height * scale)
    canvas.getContext('2d')!.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
    bitmap.close()
    // PNG e WebP possono avere lo sfondo trasparente: in JPEG diventerebbe nero.
    const type = ['image/png', 'image/webp'].includes(file.type) ? 'image/png' : 'image/jpeg'
    const blob = await new Promise<Blob | null>(resolve => canvas.toBlob(resolve, type, 0.88))
    return blob && blob.size < file.size ? blob : file
  }
  catch {
    return file
  }
}
