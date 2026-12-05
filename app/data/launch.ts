// Temporary launch gate. While `enabled` is true, every route redirects to /coming-soon
// except those in `openPaths` (exact paths) and `alwaysOpen` (patterns that stay reachable while closed).
// To open a page, add its path (e.g. '/about'). To launch the whole site, set `enabled` to false.
export const launch = {
  enabled: true,
  openPaths: [] as string[],
  alwaysOpen: [
    /^\/coming-soon$/,
    /^\/admin(\/.*)?$/, // dashboard, reached by direct link only
    /^\/q\/[^/]+$/, // permanent QR links
    /^\/projects\/[^/]+$/ // individual project pages (QR destinations); the /projects list stays closed
  ] as RegExp[]
}

export const isOpenPath = (rawPath: string) => {
  if (!launch.enabled) return true
  const path = rawPath.replace(/\/+$/, '') || '/'
  return launch.openPaths.includes(path) || launch.alwaysOpen.some((re) => re.test(path))
}
