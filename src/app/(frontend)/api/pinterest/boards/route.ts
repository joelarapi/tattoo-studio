import type { NextRequest } from 'next/server'
import { NextResponse } from 'next/server'

import { freshSession, pinterestRequest } from '@/lib/pinterest/api'
import {
  authorizedEditor,
  cookieOptions,
  decryptSession,
  encryptSession,
  TOKEN_COOKIE,
  type PinterestSession,
} from '@/lib/pinterest/session'

export async function GET(request: NextRequest) {
  if (!(await authorizedEditor(request)))
    return Response.json({ error: 'Unauthorized' }, { status: 401 })
  const saved = decryptSession(request.cookies.get(TOKEN_COOKIE)?.value)
  if (!saved) return Response.json({ error: 'Connect Pinterest first' }, { status: 401 })
  let session: PinterestSession | undefined
  try {
    session = await freshSession(saved)
    let bookmark: string | undefined
    let boards: { items?: { id: string; name: string }[]; bookmark?: string } = {}
    const items: { id: string; name: string }[] = []
    for (let page = 0; page < 10; page++) {
      const query = new URLSearchParams({ page_size: '250' })
      if (bookmark) query.set('bookmark', bookmark)
      boards = (await pinterestRequest(`/boards?${query}`, session)) as typeof boards
      items.push(...(boards.items ?? []))
      bookmark = boards.bookmark
      if (!bookmark || items.length >= 100) break
    }
    const response = NextResponse.json({ items: items.slice(0, 100), bookmark })
    if (session !== saved)
      response.cookies.set(TOKEN_COOKIE, encryptSession(session), cookieOptions)
    return response
  } catch {
    const response = NextResponse.json(
      { error: 'Could not load boards. Reconnect Pinterest.' },
      { status: 502 },
    )
    if (session && session !== saved)
      response.cookies.set(TOKEN_COOKIE, encryptSession(session), cookieOptions)
    return response
  }
}
