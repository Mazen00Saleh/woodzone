// Makes every uploaded video a standard MP4 (H.264 video + AAC audio) that plays in every browser and phone, and as
// small as it can be without a visible loss. Runs in the browser with the device's own video encoder (nothing is
// sent anywhere to be converted).
//
// Short samples of the video are compressed at rising bitrates until they look the same as the original (see
// videoQuality.ts), then the finished video is checked the same way. The resolution stays as it is. If compressing would not save much, a video that already is
// H.264/AAC in an MP4 is only repackaged: its picture and sound are copied untouched.
// Only a video that cannot fit the storage limit any other way loses quality, and resolution last.
//
// Either way the camera's metadata is left behind, including the GPS location phones embed (as tags or as a separate
// data track), so published videos never reveal where a client lives.
import { formatBytes } from '~/utils/mediaFiles'
import { GOOD_AVERAGE, GOOD_WORST, comparePictures } from '~/utils/videoQuality'

const FULL_HD = 1920 * 1080
const STEPS = [3, 4, 5, 6.5, 8, 10].map((mbps) => mbps * 1_000_000) // bitrates tried for a Full HD picture
const WORTHWHILE = 0.85 // compress only if it saves at least 15%
const MIN_BITRATE = 1_500_000 // for a Full HD picture; below this the picture falls apart
const AUDIO_BITRATE = 192_000 // allowance for the sound
const SAMPLE_SECONDS = 1.5
const CHECKING = 0.3 // share of the progress bar used while testing samples
const TOO_BIG = `This video could not be made small enough to store (${formatBytes(MAX_STORED_BYTES)}). Please shorten it and try again.`

export type VideoResult = { blob: Blob; mime: 'video/mp4'; width: number | null; height: number | null; converted: boolean }

type Plan = { bitrate: number; longEdge: number }

export async function toMp4(file: Blob, onProgress: (fraction: number) => void): Promise<VideoResult> {
  const mb = await import('mediabunny')
  const input = new mb.Input({ source: new mb.BlobSource(file), formats: mb.ALL_FORMATS })
  try {
    const track = await input.getPrimaryVideoTrack().catch(() => null)
    if (!track) throw new Error('This video could not be read. Please export it as MP4 and try again.')
    const audio = await input.getPrimaryAudioTrack().catch(() => null)
    const width = track.displayWidth
    const height = track.displayHeight
    const long = Math.max(width, height)
    const duration = Math.max(1, await input.computeDuration())

    const isMp4 = (await input.getFormat()) instanceof mb.Mp4InputFormat
    const universal = isMp4 && track.codec === 'avc' && (!audio || audio.codec === 'aac') && long <= 3840
    const fits = file.size <= MAX_STORED_BYTES
    const canEncode = (await mb.canEncodeVideo('avc', { width, height })) && (await track.canDecode())
    if (!canEncode && !(universal && fits)) {
      throw new Error(
        universal ? TOO_BIG : 'This browser cannot convert this video to MP4. Use Chrome or Edge, or export the video as MP4 (H.264) first.'
      )
    }

    const sizeAt = (longEdge: number) => {
      const scale = Math.min(1, longEdge / long)
      return scale < 1 ? { w: Math.round((width * scale) / 2) * 2, h: Math.round((height * scale) / 2) * 2 } : { w: width, h: height }
    }
    // Bigger pictures need more bits, but not in direct proportion.
    const scaled = (bitrate: number, longEdge: number) => {
      const { w, h } = sizeAt(longEdge)
      return Math.round(bitrate * Math.pow((w * h) / FULL_HD, 0.75))
    }

    /** Writes an MP4: re-encoded to the plan, or with picture and sound copied as they are when there is no plan. */
    const write = async (plan: Plan | null, opts: { trim?: { start: number; end: number }; progress?: (f: number) => void } = {}) => {
      const output = new mb.Output({ format: new mb.Mp4OutputFormat({ fastStart: 'in-memory' }), target: new mb.BufferTarget() })
      const size = plan && sizeAt(plan.longEdge)
      const conversion = await mb.Conversion.init({
        input,
        output,
        tracks: 'primary',
        tags: {}, // write no metadata (by default the original's tags would be copied over)
        ...(opts.trim ? { trim: opts.trim } : {}),
        ...(plan
          ? {
              video: {
                codec: 'avc' as const,
                bitrate: plan.bitrate,
                forceTranscode: true,
                ...(size && size.w !== width ? (width >= height ? { width: size.w } : { height: size.h }) : {})
              },
              audio: opts.trim ? { discard: true } : { codec: 'aac' as const } // AAC sound is copied, anything else converted
            }
          : {})
      })
      if (!conversion.isValid) throw new Error('This video could not be converted to MP4. Please export it as MP4 (H.264) and try again.')
      if (opts.progress) conversion.onProgress = opts.progress
      await conversion.execute()
      const buffer = (output.target as InstanceType<typeof mb.BufferTarget>).buffer
      if (!buffer) throw new Error('The video could not be converted. Please try again.')
      return new Blob([buffer], { type: 'video/mp4' })
    }

    const sink = new mb.VideoSampleSink(track)
    /** True when short samples from the start, middle and end look the same as the original at this bitrate. */
    const looksTheSame = async (plan: Plan) => {
      const scores = await Promise.all(
        (duration > 6 ? [0.15, 0.5, 0.8] : [0]).map(async (at) => {
          const first = await sink.getSample(duration * at)
          const start = first?.timestamp ?? 0 // begin exactly on a frame, so both videos line up
          first?.close()
          const end = Math.min(duration, start + SAMPLE_SECONDS)
          const sample = new mb.Input({ source: new mb.BlobSource(await write(plan, { trim: { start, end } })), formats: mb.ALL_FORMATS })
          try {
            const compressed = await sample.getPrimaryVideoTrack()
            if (!compressed) return { average: 0, worst: 0 }
            const moments = [0.45, 0.85].map((f) => (end - start) * f)
            return await comparePictures(track, compressed, moments.map((t) => ({ original: start + t, compressed: t })))
          } finally {
            sample.dispose()
          }
        })
      )
      const average = scores.reduce((sum, s) => sum + s.average, 0) / scores.length
      return average >= GOOD_AVERAGE && Math.min(...scores.map((s) => s.worst)) >= GOOD_WORST
    }

    // The highest bitrates that still save enough to be worth it, and that still fit the storage limit (10% to spare).
    const worthwhile = ((file.size * 8) / duration) * WORTHWHILE - AUDIO_BITRATE
    const budget = (MAX_STORED_BYTES * 0.9 * 8) / duration - AUDIO_BITRATE

    /** Checks the finished video at moments spread over its whole length. */
    const stillLooksTheSame = async (blob: Blob) => {
      const result = new mb.Input({ source: new mb.BlobSource(blob), formats: mb.ALL_FORMATS })
      try {
        const compressed = await result.getPrimaryVideoTrack()
        if (!compressed) return false
        const moments = Array.from({ length: 20 }, (_, i) => (duration * (i + 0.5)) / 20)
        const { average, worst } = await comparePictures(track, compressed, moments.map((t) => ({ original: t, compressed: t })))
        return average >= GOOD_AVERAGE && worst >= GOOD_WORST
      } finally {
        result.dispose()
      }
    }

    // The progress bar only moves forward: testing samples fills the first part, writing the video the rest.
    let shown = 0
    const report = (f: number) => onProgress((shown = Math.max(shown, Math.min(1, f))))
    const writing = (f: number) => report(CHECKING + f * (1 - CHECKING))

    const convert = async (): Promise<{ blob: Blob; plan: Plan | null }> => {
      const copy = async () => ({ blob: await write(null, { progress: writing }), plan: null })
      if (!canEncode) return copy()
      const keepable = universal && fits
      const ceiling = keepable ? Math.min(worthwhile, budget) : budget
      for (const [i, step] of STEPS.entries()) {
        const plan = { bitrate: scaled(step, long), longEdge: long }
        if (plan.bitrate > ceiling) break
        if (await looksTheSame(plan)) {
          const blob = await write(plan, { progress: writing })
          if (keepable && blob.size > file.size * WORTHWHILE) break
          if (blob.size <= MAX_STORED_BYTES && (await stillLooksTheSame(blob))) return { blob, plan }
        }
        report(((i + 1) / STEPS.length) * CHECKING)
      }
      if (keepable) return copy() // compressing would show, or save too little: store the original
      // It has to be converted: use the best quality that fits, lowering the resolution only when there is no other way.
      for (const longEdge of [long, 1920, 1280]) {
        if (longEdge > long) continue
        const bitrate = Math.min(scaled(STEPS.at(-1)!, longEdge), budget)
        const enough = longEdge > 1280 ? scaled(STEPS[0]!, longEdge) : scaled(MIN_BITRATE, longEdge)
        if (bitrate < enough) continue
        let plan = { bitrate: Math.round(bitrate), longEdge }
        let blob = await write(plan, { progress: writing })
        if (blob.size > MAX_STORED_BYTES) {
          // Encoders treat the bitrate as a target, not a promise: aim lower once.
          plan = { longEdge, bitrate: Math.round((plan.bitrate * MAX_STORED_BYTES * 0.9) / blob.size) }
          blob = await write(plan, { progress: writing })
        }
        return { blob, plan }
      }
      throw new Error(`This video is too long to fit in ${formatBytes(MAX_STORED_BYTES)}. Please shorten it and try again.`)
    }

    const { blob, plan } = await convert()
    if (blob.size > MAX_STORED_BYTES) throw new Error(TOO_BIG)
    const size = sizeAt(plan?.longEdge ?? long)
    return { blob, mime: 'video/mp4', width: size.w, height: size.h, converted: !!plan }
  } catch (e) {
    throw e instanceof Error ? e : new Error('The video could not be converted. Please try again.')
  } finally {
    input.dispose()
  }
}
