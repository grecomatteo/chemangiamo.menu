import type { Photo } from '#shared/types'

export const PHOTO_WIDTHS = [480, 960, 1600] as const

export function photoUrl(photo: Photo, width: (typeof PHOTO_WIDTHS)[number]): string {
  return `/media/foto/${photo.id}-${width}.webp`
}
