import type { MetadataRoute } from 'next'
import { siteUrl } from '@/lib/marketing/site-url'

// WF-49: apenas a página pública de apresentação.
export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: new URL('/', siteUrl()).toString(), changeFrequency: 'monthly', priority: 1 }]
}
