// Pure helpers for project media (auto-imported in the app).
import type { ProjectMediaRecord, ProjectWithMedia } from '~/types/models'

/** Media in display order. */
export const sortedMedia = (project: ProjectWithMedia) => [...project.media].sort((a, b) => a.position - b.position)

/**
 * The cover photo: the one the owner chose. Without a choice, a project that has a video has no cover
 * (its video's still picture is used instead); a photo-only project falls back to its first photo.
 */
export const projectCover = (project: ProjectWithMedia): ProjectMediaRecord | undefined => {
  const media = sortedMedia(project)
  const chosen = media.find((m) => m.id === project.cover_media_id && m.kind === 'image')
  if (chosen) return chosen
  return media.some((m) => m.kind === 'video') ? undefined : media.find((m) => m.kind === 'image')
}

/** Description split into paragraphs on blank lines. */
export const paragraphs = (text: string | null | undefined) =>
  (text ?? '')
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean)

/** Videos in display order. A project normally has one: its showcase video. */
export const projectVideos = (project: ProjectWithMedia): ProjectMediaRecord[] => sortedMedia(project).filter((m) => m.kind === 'video')
