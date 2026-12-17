import {
  createProject as createProjectRow,
  deleteProject as deleteProjectRow,
  getProjectForEdit,
  listAllProjects,
  updateProject as updateProjectRow
} from '~/repositories/adminProjects'
import type { ProjectFormInput } from '~/types/models'

const LIST_KEY = 'admin-projects'

/** All projects for the dashboard (drafts included). Loaded in the browser. */
export const useAdminProjects = () => {
  const client = useSupabaseClient()
  return useAsyncData(LIST_KEY, () => listAllProjects(client), { server: false, lazy: true, default: () => [] })
}

/** One project for the edit page (null when not found). Loaded in the browser. */
export const useAdminProject = (id: MaybeRefOrGetter<string>) => {
  const client = useSupabaseClient()
  return useAsyncData(() => `admin-project-${toValue(id)}`, () => getProjectForEdit(client, toValue(id)), {
    server: false,
    lazy: true,
    default: () => null
  })
}

/** Write operations. Each one refreshes the cached project list so the dashboard never shows stale data. */
export const useAdminProjectActions = () => {
  const client = useSupabaseClient()
  const refreshList = () => refreshNuxtData(LIST_KEY)

  return {
    async create(input: ProjectFormInput) {
      const id = await createProjectRow(client, input)
      await refreshList()
      return id
    },
    async update(id: string, input: ProjectFormInput) {
      await updateProjectRow(client, id, input)
      await Promise.all([refreshList(), refreshNuxtData(`admin-project-${id}`)])
    },
    async remove(id: string) {
      const result = await deleteProjectRow(client, id)
      clearNuxtData(`admin-project-${id}`)
      await refreshList()
      return result
    }
  }
}

const dateFormat = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
export const formatAdminDate = (iso: string) => dateFormat.format(new Date(iso))
