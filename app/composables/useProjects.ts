import { getPublishedProjectBySlug, listPublishedProjects } from '~/repositories/projects'

/** Published projects, newest first. */
export const usePublishedProjects = (opts: { limit?: number } = {}) => {
  const client = useSupabaseClient()
  return useAsyncData(`published-projects-${opts.limit ?? 'all'}`, () => listPublishedProjects(client, opts), {
    default: () => []
  })
}

/** One published project by slug (null when missing or unpublished). */
export const usePublishedProject = (slug: MaybeRefOrGetter<string>) => {
  const client = useSupabaseClient()
  return useAsyncData(
    () => `published-project-${toValue(slug)}`,
    () => getPublishedProjectBySlug(client, toValue(slug))
  )
}
