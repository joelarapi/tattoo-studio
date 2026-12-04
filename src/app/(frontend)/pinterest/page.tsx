import { headers, cookies } from 'next/headers'
import Link from 'next/link'
import { redirect } from 'next/navigation'

import { hasRole } from '@/access'
import { getPayloadClient } from '@/lib/payload'
import { decryptSession, TOKEN_COOKIE } from '@/lib/pinterest/session'

import { Publisher } from './Publisher'

export const dynamic = 'force-dynamic'
export const metadata = { robots: { index: false, follow: false } }

const notices: Record<string, string> = {
  connected: 'Pinterest connected. Choose a photo and board below.',
  disconnected: 'Pinterest disconnected in this browser.',
  published: 'Pinterest accepted the Pin. Check your Pinterest account to view it.',
  'connect-error': 'Pinterest could not connect. Please try again.',
  'publish-error':
    'Pinterest could not publish the Pin. Check the board and image, then try again.',
}

export default async function PinterestPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; error?: string }>
}) {
  const payload = await getPayloadClient()
  const { user } = await payload.auth({ headers: await headers() })
  if (!hasRole(user, 'admin', 'editor')) redirect('/admin/login')

  const connected = Boolean(decryptSession((await cookies()).get(TOKEN_COOKIE)?.value))
  const result = await payload.find({
    collection: 'portfolio-items',
    where: { clientConsent: { equals: true } },
    depth: 1,
    limit: 100,
    sort: '-updatedAt',
  })
  const pieces = result.docs
    .map((piece) => ({
      id: piece.id,
      title: piece.title,
      photos: (piece.images ?? []).map((image, index) =>
        typeof image === 'number' ? `Photo ${index + 1}` : image.alt || `Photo ${index + 1}`,
      ),
    }))
    .filter((piece) => piece.photos.length > 0)
  const { status, error } = await searchParams

  return (
    <main className="min-h-screen px-site py-section text-white">
      <div className="mx-auto max-w-3xl">
        <p className="label">Studio / Pinterest</p>
        <h1 className="mt-5 text-h2">Publish portfolio photos</h1>
        <p className="mt-5">Only pieces marked as approved for publication are listed here.</p>
        {status && notices[status] && (
          <p role="status" className="mt-5 border border-white/30 p-4">
            {notices[status]}
            {status === 'publish-error' && error?.startsWith('Pinterest API request failed') && (
              <span className="mt-2 block text-sm">{error.slice(0, 260)}</span>
            )}
          </p>
        )}
        {connected ? (
          <>
            <Publisher pieces={pieces} />
            <Link
              href="/api/pinterest/connect"
              prefetch={false}
              className="mt-8 link-text inline-block"
            >
              Reconnect Pinterest
            </Link>
            <form action="/api/pinterest/disconnect" method="post" className="mt-10">
              <button type="submit" className="link-text">
                Disconnect this browser
              </button>
            </form>
          </>
        ) : (
          <Link
            className="mt-8 btn inline-flex btn-accent"
            href="/api/pinterest/connect"
            prefetch={false}
          >
            Connect Pinterest
          </Link>
        )}
        <p className="mt-8 text-sm">
          With Pinterest Trial access, Pins are visible only to the account owner. Standard access
          is required for public Pins.
        </p>
      </div>
    </main>
  )
}
