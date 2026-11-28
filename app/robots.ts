import type { MetadataRoute } from 'next'
import { siteUrl } from '@/lib/marketing/site-url'

// WF-49: só a página pública é indexável. Autenticação, APIs e área logada ficam de fora.
export default function robots(): MetadataRoute.Robots {
  const base = siteUrl()
  return {
    rules: {
      userAgent: '*',
      allow: '/$',
      disallow: [
        '/api/', '/auth/', '/platform/', '/songs', '/repertoire', '/schedule',
        '/users', '/profile', '/release-notes',
      ],
    },
    sitemap: new URL('/sitemap.xml', base).toString(),
  }
}
