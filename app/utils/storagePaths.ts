// Single source of truth for where project files live in the project-media bucket.
// Used by dashboard uploads (stage 6) and by project deletion, so they cannot drift apart.
export const projectMediaFolder = (projectId: string) => `projects/${projectId}`
export const projectMediaPath = (projectId: string, fileName: string) => `${projectMediaFolder(projectId)}/${fileName}`
