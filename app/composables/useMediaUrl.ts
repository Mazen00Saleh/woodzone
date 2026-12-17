/** Returns a function that turns a stored file key into its public address on the media domain. */
export const useMediaUrl = () => {
  const base = useRuntimeConfig().public.mediaBaseUrl.replace(/\/+$/, '')
  return (path: string | null | undefined) => (path ? `${base}/${path}` : '')
}
