// Makes every uploaded video a standard MP4 (H.264 video + AAC audio) so it plays in every browser and phone.
// Runs in the browser with the device's own video encoder (nothing is sent anywhere to be converted).
// A video that already is H.264/AAC in an MP4 is only repackaged: its picture and sound are copied as they are, so
// good files are never re-compressed. Either way the camera's metadata is left behind, including the GPS location
// phones embed (as tags or as a separate data track), so published videos never reveal where a client lives.
import { MAX_VIDEO_BYTES, formatBytes } from '~/utils/mediaFiles'

const MAX_LONG_EDGE = 1920 // Full HD is plenty for a project page and keeps files small

export type VideoResult = { blob: Blob; mime: 'video/mp4'; width: number | null; height: number | null; converted: boolean }

export async function toMp4(file: File, onProgress: (fraction: number) => void): Promise<VideoResult> {
  const mb = await import('mediabunny')
  const input = new mb.Input({ source: new mb.BlobSource(file), formats: mb.ALL_FORMATS })
  try {
    const track = await input.getPrimaryVideoTrack().catch(() => null)
    if (!track) throw new Error('This video could not be read. Please export it as MP4 and try again.')
    const audio = await input.getPrimaryAudioTrack().catch(() => null)
    const width = track.displayWidth
    const height = track.displayHeight

    const isMp4 = (await input.getFormat()) instanceof mb.Mp4InputFormat
    const universal = isMp4 && track.codec === 'avc' && (!audio || audio.codec === 'aac') && Math.max(width, height) <= 3840

    if (!universal && !(await mb.canEncodeVideo('avc'))) {
      throw new Error('This browser cannot convert this video to MP4. Use Chrome or Edge, or export the video as MP4 (H.264) first.')
    }

    const long = Math.max(width, height)
    const scale = !universal && long > MAX_LONG_EDGE ? MAX_LONG_EDGE / long : 1
    const output = new mb.Output({ format: new mb.Mp4OutputFormat({ fastStart: 'in-memory' }), target: new mb.BufferTarget() })
    const conversion = await mb.Conversion.init({
      input,
      output,
      tracks: 'primary',
      tags: {}, // write no metadata (by default the original's tags would be copied over)
      ...(universal
        ? {} // no options: both tracks are copied without re-encoding
        : {
            video: {
              codec: 'avc' as const,
              quality: mb.QUALITY_HIGH,
              ...(scale < 1 ? (width >= height ? { width: Math.round((width * scale) / 2) * 2 } : { height: Math.round((height * scale) / 2) * 2 }) : {})
            },
            audio: { codec: 'aac' as const }
          })
    })
    if (!conversion.isValid) throw new Error('This video could not be converted to MP4. Please export it as MP4 (H.264) and try again.')
    conversion.onProgress = (p) => onProgress(p)
    await conversion.execute()

    const buffer = (output.target as InstanceType<typeof mb.BufferTarget>).buffer
    if (!buffer) throw new Error('The video could not be converted. Please try again.')
    if (buffer.byteLength > MAX_VIDEO_BYTES) {
      throw new Error(`After conversion this video is ${formatBytes(buffer.byteLength)}, over the 500 MB limit. Please shorten it.`)
    }
    const out = scale < 1 ? { w: Math.round(width * scale), h: Math.round(height * scale) } : { w: width, h: height }
    return { blob: new Blob([buffer], { type: 'video/mp4' }), mime: 'video/mp4', width: out.w, height: out.h, converted: !universal }
  } catch (e) {
    throw e instanceof Error ? e : new Error('The video could not be converted. Please try again.')
  } finally {
    input.dispose()
  }
}
