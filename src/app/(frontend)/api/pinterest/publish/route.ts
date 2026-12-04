import type { NextRequest } from 'next/server'
import { NextResponse } from 'next/server'

import { getPayloadClient } from '@/lib/payload'
import { freshSession, pinterestRequest } from '@/lib/pinterest/api'
import {
  authorizedEditor,
  cookieOptions,
  decryptSession,
  encryptSession,
  sameOrigin,
  TOKEN_COOKIE,
  type PinterestSession,
} from '@/lib/pinterest/session'
import type { Media } from '@/payload-types'

export async function POST(request: NextRequest) {
  if (!sameOrigin(request) || !(await authorizedEditor(request))) {
    return new Response('Unauthorized', { status: 401 })
  }
  const saved = decryptSession(request.cookies.get(TOKEN_COOKIE)?.value)
  if (!saved) return new Response('Connect Pinterest first', { status: 401 })
  const form = await request.formData()
  const pieceId = Number(form.get('pieceId'))
  const imageIndex = Number(form.get('imageIndex'))
  const boardId = form.get('boardId')
  if (
    !Number.isSafeInteger(pieceId) ||
    pieceId < 1 ||
    !Number.isSafeInteger(imageIndex) ||
    imageIndex < 0 ||
    typeof boardId !== 'string' ||
    !/^\d{1,30}$/.test(boardId)
  ) {
    return new Response('Invalid portfolio piece, photo, or board', { status: 400 })
  }

  let session: PinterestSession | undefined
  try {
    const payload = await getPayloadClient()
    const piece = await payload.findByID({ collection: 'portfolio-items', id: pieceId, depth: 1 })
    if (!piece.clientConsent || !piece.slug)
      return new Response('This piece cannot be shared', { status: 400 })
    const image = piece.images?.[imageIndex]
    if (!image || typeof image === 'number' || !(image as Media).url) {
      return new Response('This photo is unavailable', { status: 400 })
    }
    const site = process.env.NEXT_PUBLIC_SITE_URL
    if (!site) throw new Error('Site URL is missing')
    const imageUrl = new URL((image as Media).url!, site).toString()
    if (!imageUrl.startsWith('https://'))
      return new Response('The photo needs a public HTTPS URL', { status: 400 })
    const pageUrl = new URL(`/portfolio/${encodeURIComponent(piece.slug)}`, site).toString()
    session = await freshSession(saved)
    await pinterestRequest('/pins', session, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        board_id: boardId,
        title: piece.title,
        description: piece.summary,
        alt_text: (image as Media).alt,
        link: pageUrl,
        media_source: { source_type: 'image_url', url: imageUrl, is_standard: true },
      }),
    })
    const response = NextResponse.redirect(new URL('/pinterest?status=published', request.url), 303)
    if (session !== saved)
      response.cookies.set(TOKEN_COOKIE, encryptSession(session), cookieOptions)
    return response
  } catch (error) {
    const destination = new URL('/pinterest?status=publish-error', request.url)
    if (error instanceof Error && error.message.startsWith('Pinterest API request failed')) {
      destination.searchParams.set('error', error.message)
    }
    const response = NextResponse.redirect(destination, 303)
    if (session && session !== saved)
      response.cookies.set(TOKEN_COOKIE, encryptSession(session), cookieOptions)
    return response
  }
}
