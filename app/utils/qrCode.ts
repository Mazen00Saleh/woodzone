// QR code generation for project links. One place for the encoded address and the print settings.
// The QR encodes <site address>/q/<token>. The token never changes, so printed codes keep working even if the
// project's own web address is edited. The site address comes from NUXT_PUBLIC_SITE_URL and must be final before printing.
export const qrOptions = {
  errorCorrectionLevel: 'Q', // survives ~25% damage or a small logo, while keeping the code easy to scan
  margin: 4, // the quiet zone scanners need
  color: { dark: '#121821', light: '#ffffff' }
} as const

export const qrTarget = (siteUrl: string, token: string) => `${siteUrl.replace(/\/+$/, '')}/q/${token}`

export const loadQr = async () => (await import('qrcode')).default

export async function qrSvg(text: string, width?: number) {
  const QR = await loadQr()
  return QR.toString(text, { ...qrOptions, type: 'svg', ...(width ? { width } : {}) })
}

/** PNG as a data URL, `width` pixels square (1600 prints crisply at about 13 cm at 300 dpi). */
export async function qrPng(text: string, width = 1600) {
  const QR = await loadQr()
  return QR.toDataURL(text, { ...qrOptions, type: 'image/png', width })
}
