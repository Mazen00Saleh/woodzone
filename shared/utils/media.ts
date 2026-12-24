// Storage facts the dashboard and the server both rely on.
export const MEDIA_BUCKET = 'project-media'
/** Largest file Supabase's Free plan stores. The bucket has the same limit (see the supabase_media migration). */
export const MAX_STORED_BYTES = 50 * 1024 * 1024

/**
 * Every video is stored with a small still picture beside it, under the same name. Pages show the still and load the
 * video only when someone plays it, which keeps visits inside the free plan's monthly download allowance.
 */
export const videoStillPath = (videoPath: string) => videoPath.replace(/\.[a-z0-9]+$/i, '.jpg')

/** Public address of a stored file. */
export const mediaPublicUrl = (supabaseUrl: string, path: string) =>
  `${supabaseUrl.replace(/\/+$/, '')}/storage/v1/object/public/${MEDIA_BUCKET}/${path}`
