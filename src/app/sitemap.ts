import type { MetadataRoute } from 'next'

import { getPayloadClient } from '@/lib/payload'
import { pathForDoc } from '@/lib/routes'
import { getCanonicalOrigin } from '@/lib/site-url'
import type { Media } from '@/payload-types'

// Refresh published URLs without requiring a new deployment after CMS edits.
export const revalidate = 300

function imageURLs(media: (Media | number | null | undefined)[], origin: string): string[] {
  const urls = media.flatMap((image) => {
    if (!image || typeof image !== 'object' || !image.url) return []
    if (image.mimeType && !image.mimeType.startsWith('image/')) return []
    if (/placeholder[-_]/i.test([image.filename, image.url].join(' '))) return []
    try {
      const url = new URL(image.url, origin)
      return url.protocol === 'https:' || url.protocol === 'http:' ? [url.href] : []
    } catch {
      return []
    }
  })
  return [...new Set(urls)]
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const payload = await getPayloadClient()
  const origin = getCanonicalOrigin()
  const [pages, posts, pieces] = await Promise.all([
    payload.find({
      collection: 'pages', depth: 0, pagination: false, draft: false, overrideAccess: false,
      where: { _status: { equals: 'published' } },
      select: { slug: true, updatedAt: true },
    }),
    payload.find({
      collection: 'posts', depth: 1, pagination: false, draft: false, overrideAccess: false,
      where: { _status: { equals: 'published' } },
      select: { slug: true, updatedAt: true, cover: true },
    }),
    payload.find({
      collection: 'portfolio-items', depth: 1, pagination: false, draft: false, overrideAccess: false,
      select: { slug: true, updatedAt: true, images: true, videoPoster: true },
    }),
  ])
  const entries: MetadataRoute.Sitemap = [
    ...pages.docs.filter((doc) => doc.slug && !doc.slug.includes('/')).map((doc) => ({
      url: new URL(pathForDoc('pages', doc.slug), origin).href,
      lastModified: doc.updatedAt,
    })),
    ...posts.docs.filter((doc) => doc.slug).map((doc) => ({
      url: new URL(pathForDoc('posts', doc.slug), origin).href,
      lastModified: doc.updatedAt,
      images: imageURLs([doc.cover], origin),
    })),
    ...pieces.docs.filter((doc) => doc.slug).map((doc) => ({
      url: new URL(pathForDoc('portfolio-items', doc.slug), origin).href,
      lastModified: doc.updatedAt,
      images: imageURLs([...(doc.images ?? []), doc.videoPoster], origin),
    })),
    ...[
      '/visiting-albania/from-italy',
      '/visit/from-germany',
      '/visit/from-poland',
      '/services/geometric-tattoo',
    ].map((path) => ({ url: new URL(path, origin).href })),
  ]
  return [...new Map(entries.map((entry) => [entry.url, entry])).values()]
}
