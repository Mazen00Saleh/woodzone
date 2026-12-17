/** A one-time confirmation shown on the next dashboard page (for example after saving a project). */
export type Flash = { type: 'success' | 'error'; text: string }
export const useFlash = () => useState<Flash | null>('admin:flash', () => null)
