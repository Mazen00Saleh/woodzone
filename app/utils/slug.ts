// Web-address helpers. The database only accepts lowercase letters, numbers and single hyphens.
export const SLUG_PATTERN = /^[a-z0-9]+(-[a-z0-9]+)*$/
export const SLUG_MAX = 120

/** Suggests a slug from a title. Returns '' when nothing usable remains (e.g. an Arabic-only title). */
export const slugify = (text: string) =>
  text
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, SLUG_MAX)
    .replace(/-+$/g, '')

/** A valid placeholder slug for titles that cannot be turned into one. */
export const fallbackSlug = () => `project-${Math.random().toString(36).slice(2, 7)}`
