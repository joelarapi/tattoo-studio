import { timingSafeEqual } from 'node:crypto'

import type { NextRequest } from 'next/server'
import { NextResponse } from 'next/server'

import { exchangeCode } from '@/lib/pinterest/api'
import {
  authorizedEditor,
  cookieOptions,
  encryptSession,
  STATE_COOKIE,
  TOKEN_COOKIE,
} from '@/lib/pinterest/session'

export async function GET(request: NextRequest) {
  if (!(await authorizedEditor(request))) return new Response('CMS login required', { status: 401 })
  const code = request.nextUrl.searchParams.get('code')
  const state = request.nextUrl.searchParams.get('state')
  const pending = request.cookies.get(STATE_COOKIE)?.value
  const environment = pending?.startsWith('sandbox.') ? 'sandbox' : 'production'
  const expected = pending?.split('.', 2)[1]
  const stateBytes = Buffer.from(state || '')
  const expectedBytes = Buffer.from(expected || '')
  if (
    !code ||
    !state ||
    !expected ||
    stateBytes.length !== expectedBytes.length ||
    !timingSafeEqual(stateBytes, expectedBytes)
  ) {
    return new Response('Invalid Pinterest authorization. Try connecting again.', { status: 400 })
  }
  try {
    const session = await exchangeCode(code, environment)
    const response = NextResponse.redirect(new URL('/pinterest?status=connected', request.url))
    response.cookies.delete(STATE_COOKIE)
    response.cookies.set(TOKEN_COOKIE, encryptSession(session), cookieOptions)
    return response
  } catch {
    return NextResponse.redirect(new URL('/pinterest?status=connect-error', request.url))
  }
}
