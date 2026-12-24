// Takes a small still picture from a video, shown on project cards and before the video is played.
const LONG_EDGE = 1280

/** Returns null when this browser cannot read the video's frames; pages then show the video itself. */
export async function videoStill(video: Blob): Promise<Blob | null> {
  const mb = await import('mediabunny')
  const input = new mb.Input({ source: new mb.BlobSource(video), formats: mb.ALL_FORMATS })
  try {
    const track = await input.getPrimaryVideoTrack()
    if (!track || !(await track.canDecode())) return null
    const scale = Math.min(1, LONG_EDGE / Math.max(track.displayWidth, track.displayHeight))
    const canvas = new OffscreenCanvas(Math.round(track.displayWidth * scale), Math.round(track.displayHeight * scale))
    const sample = await new mb.VideoSampleSink(track).getSample(Math.min(0.5, (await input.computeDuration()) / 2))
    if (!sample) return null
    sample.draw(canvas.getContext('2d')!, 0, 0, canvas.width, canvas.height)
    sample.close()
    return await canvas.convertToBlob({ type: 'image/jpeg', quality: 0.8 })
  } catch {
    return null
  } finally {
    input.dispose()
  }
}
