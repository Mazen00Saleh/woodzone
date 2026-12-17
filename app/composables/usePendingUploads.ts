/** Files chosen on the "New project" page, handed to the edit page so they upload as soon as it opens. */
export const usePendingUploads = () => useState<{ projectId: string; files: File[] } | null>('admin:pending-uploads', () => null)
