// Re-saves a photo in the browser before upload: applies the camera's rotation, scales it down to
// IMAGE_MAX_EDGE on the long side, and re-encodes it as JPEG. Re-encoding drops all metadata, including
// the GPS location phones embed, so published photos never reveal where a client lives.
import { IMAGE_MAX_EDGE } from './mediaFiles'

export type ProcessedImage = { blob: Blob; width: number; height: number; mime: 'image/jpeg' }

export async function resavePhoto(file: File): Promise<ProcessedImage> {
  let bitmap: ImageBitmap
  try {
    bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' })
  } catch {
    throw new Error('This photo could not be read. Try saving it as a JPEG and uploading again.')
  }

  try {
    const scale = Math.min(1, IMAGE_MAX_EDGE / Math.max(bitmap.width, bitmap.height))
    const width = Math.max(1, Math.round(bitmap.width * scale))
    const height = Math.max(1, Math.round(bitmap.height * scale))

    const canvas = document.createElement('canvas')
    canvas.width = width
    canvas.height = height
    const ctx = canvas.getContext('2d')
    if (!ctx) throw new Error('Your browser could not prepare this photo.')
    ctx.fillStyle = '#ffffff' // JPEG has no transparency
    ctx.fillRect(0, 0, width, height)
    ctx.imageSmoothingQuality = 'high'
    ctx.drawImage(bitmap, 0, 0, width, height)

    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.85))
    if (!blob) throw new Error('Your browser could not prepare this photo.')
    return { blob, width, height, mime: 'image/jpeg' }
  } finally {
    bitmap.close()
  }
}
