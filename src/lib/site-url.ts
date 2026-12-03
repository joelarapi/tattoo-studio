/** Public SEO URLs follow the site's non-www redirect destination. */
export function getCanonicalOrigin(): string {
  const url = new URL(
    process.env.VERCEL_ENV === 'production'
      ? 'https://londoninktattoo.com'
      : process.env.NEXT_PUBLIC_SITE_URL || 'https://londoninktattoo.com',
  )
  url.hostname = url.hostname.replace(/^www\./i, '')
  return url.origin
}
