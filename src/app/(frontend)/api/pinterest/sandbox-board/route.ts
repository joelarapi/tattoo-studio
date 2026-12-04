import type { NextRequest } from 'next/server'
import { NextResponse } from 'next/server'

import { freshSession, pinterestRequest } from '@/lib/pinterest/api'
import {
  authorizedEditor,
  cookieOptions,
  decryptSession,
  encryptSession,
  sameOrigin,
  TOKEN_COOKIE,
} from '@/lib/pinterest/session'

export async function POST(request: NextRequest) {
  if (!sameOrigin(request) || !(await authorizedEditor(request)))
    return new Response('Unauthorized', { status: 401 })
  const saved = decryptSession(request.cookies.get(TOKEN_COOKIE)?.value)
  if (saved?.environment !== 'sandbox')
    return new Response('Connect Pinterest Sandbox first', { status: 400 })
  try {
    const session = await freshSession(saved)
    await pinterestRequest('/boards', session, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'London Ink Tattoo Portfolio (Sandbox)', privacy: 'PUBLIC' }),
    })
    const response = NextResponse.redirect(new URL('/pinterest?status=board-created', request.url), 303)
    if (session !== saved)
      response.cookies.set(TOKEN_COOKIE, encryptSession(session), cookieOptions)
    return response
  } catch {
    return NextResponse.redirect(new URL('/pinterest?status=board-error', request.url), 303)
  }
}
