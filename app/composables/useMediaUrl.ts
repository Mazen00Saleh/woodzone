/** Returns a function that turns a stored file key into its public address in Supabase Storage. */
export const useMediaUrl = () => {
  const { url } = useRuntimeConfig().public.supabase
  return (path: string | null | undefined) => (path ? mediaPublicUrl(url, path) : '')
}
