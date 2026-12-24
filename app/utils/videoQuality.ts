// Measures how close a compressed video is to its original, so the converter can stop before a loss becomes visible.
// Uses SSIM, a standard picture-similarity score: 1 is identical.
import type { InputVideoTrack } from 'mediabunny'

/** Average and worst score a compressed video must reach to count as looking the same. */
export const GOOD_AVERAGE = 0.965
export const GOOD_WORST = 0.95

type Shot = { original: number; compressed: number } // the same moment, in seconds, in each video

export async function comparePictures(original: InputVideoTrack, compressed: InputVideoTrack, shots: Shot[]) {
  const { VideoSampleSink } = await import('mediabunny')
  const width = compressed.displayWidth
  const height = compressed.displayHeight
  const reader = (track: InputVideoTrack) => {
    const ctx = new OffscreenCanvas(width, height).getContext('2d', { willReadFrequently: true })!
    const sink = new VideoSampleSink(track)
    return async (time: number) => {
      const sample = await sink.getSample(time)
      if (!sample) return null
      sample.draw(ctx, 0, 0, width, height)
      sample.close()
      return brightness(ctx.getImageData(0, 0, width, height).data)
    }
  }
  const readOriginal = reader(original)
  const readCompressed = reader(compressed)
  const scores: number[] = []
  for (const shot of shots) {
    const a = await readOriginal(shot.original)
    const b = await readCompressed(shot.compressed)
    if (a && b) scores.push(ssim(a, b, width, height))
  }
  if (!scores.length) return { average: 0, worst: 0 }
  return { average: scores.reduce((sum, s) => sum + s, 0) / scores.length, worst: Math.min(...scores) }
}

function brightness(rgba: Uint8ClampedArray) {
  const out = new Float32Array(rgba.length / 4)
  for (let i = 0; i < out.length; i++) out[i] = 0.299 * rgba[4 * i]! + 0.587 * rgba[4 * i + 1]! + 0.114 * rgba[4 * i + 2]!
  return out
}

function ssim(a: Float32Array, b: Float32Array, width: number, height: number) {
  const SIZE = 8
  const N = SIZE * SIZE
  let total = 0
  let blocks = 0
  for (let y = 0; y + SIZE <= height; y += 4) {
    for (let x = 0; x + SIZE <= width; x += 4) {
      let sumA = 0, sumB = 0, sumAA = 0, sumBB = 0, sumAB = 0
      for (let j = 0; j < SIZE; j++) {
        for (let i = 0; i < SIZE; i++) {
          const p = a[(y + j) * width + x + i]!
          const q = b[(y + j) * width + x + i]!
          sumA += p
          sumB += q
          sumAA += p * p
          sumBB += q * q
          sumAB += p * q
        }
      }
      const meanA = sumA / N
      const meanB = sumB / N
      const varA = sumAA / N - meanA * meanA
      const varB = sumBB / N - meanB * meanB
      const cov = sumAB / N - meanA * meanB
      total += ((2 * meanA * meanB + 6.5025) * (2 * cov + 58.5225)) / ((meanA * meanA + meanB * meanB + 6.5025) * (varA + varB + 58.5225))
      blocks++
    }
  }
  return blocks ? total / blocks : 0
}
