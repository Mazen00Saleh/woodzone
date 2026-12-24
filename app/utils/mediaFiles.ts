// Rules for files the dashboard accepts. The server and the bucket enforce the same limits.
import type { MediaKind } from '~/types/models'

export const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/avif'] as const
export const VIDEO_TYPES = ['video/mp4', 'video/webm', 'video/quicktime'] as const
export const ACCEPT_ATTRIBUTE = [...IMAGE_TYPES, ...VIDEO_TYPES].join(',')

export const MAX_IMAGE_INPUT_BYTES = 50 * 1024 * 1024
/** Largest video that can be chosen. Anything over MAX_STORED_BYTES is made smaller before it is uploaded. */
export const MAX_VIDEO_BYTES = 500 * 1024 * 1024
export const IMAGE_MAX_EDGE = 2400
/** Every photo uses the same alt text (screen readers, broken images, search engines). */
export const PHOTO_ALT = 'Wood Zone'

export const formatBytes = (bytes: number) => {
  if (bytes < 1024) return `${bytes} B`
  const units = ['KB', 'MB', 'GB', 'TB']
  let value = bytes / 1024
  let unit = 0
  while (value >= 1024 && unit < units.length - 1) {
    value /= 1024
    unit++
  }
  return `${value >= 100 ? value.toFixed(0) : value.toFixed(1)} ${units[unit]}`
}

export type FileCheck = { ok: true; kind: MediaKind } | { ok: false; message: string }

/** Checks a chosen file before any work is done on it. */
export const checkMediaFile = (file: File): FileCheck => {
  const name = file.name.toLowerCase()
  // Some systems (notably Windows for .mov) report no type, so fall back to the extension.
  const byExt: Record<string, string> = { mp4: 'video/mp4', m4v: 'video/mp4', mov: 'video/quicktime', webm: 'video/webm' }
  const type = file.type.toLowerCase() || byExt[name.split('.').pop() ?? ''] || ''
  if (/\.(heic|heif)$/.test(name) || type === 'image/heic' || type === 'image/heif') {
    return { ok: false, message: 'HEIC photos are not supported. Save or export the photo as JPEG first (on iPhone: Settings → Camera → Formats → Most Compatible).' }
  }
  if ((IMAGE_TYPES as readonly string[]).includes(type)) {
    return file.size > MAX_IMAGE_INPUT_BYTES
      ? { ok: false, message: 'This photo is larger than 50 MB.' }
      : { ok: true, kind: 'image' }
  }
  if ((VIDEO_TYPES as readonly string[]).includes(type)) {
    return file.size > MAX_VIDEO_BYTES
      ? { ok: false, message: `This video is ${formatBytes(file.size)}. Videos can be up to 500 MB, so please compress or shorten it.` }
      : { ok: true, kind: 'video' }
  }
  return { ok: false, message: 'This file type is not supported. Use JPEG, PNG, WebP or AVIF photos, or MP4, WebM or MOV videos.' }
}
