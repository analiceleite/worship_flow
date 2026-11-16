// URL pública do app, usada em metadados (Open Graph), robots e sitemap.
// Um APP_BASE_URL ausente ou malformado cai no endereço local em vez de quebrar o build.
export function siteUrl(): URL {
  try {
    return new URL(process.env.APP_BASE_URL || 'http://localhost:3000')
  } catch {
    return new URL('http://localhost:3000')
  }
}
