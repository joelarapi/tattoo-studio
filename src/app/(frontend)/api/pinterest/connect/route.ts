import { randomBytes } from 'node:crypto'

import type { NextRequest } from 'next/server'
import { NextResponse } from 'next/server'

import { pinterestConfig } from '@/lib/pinterest/api'
import { authorizedEditor, cookieOptions, STATE_COOKIE } from '@/lib/pinterest/session'

export async function GET(request: NextRequest) {
  if (!(await authorizedEditor(request))) return new Response('CMS login required', { status: 401 })
  let appId: string
  let redirectUri: string
  try {
    ;({ appId, redirectUri } = pinterestConfig())
  } catch {
    return new Response('Pinterest configuration is missing', { status: 503 })
  }
  const state = randomBytes(32).toString('base64url')
  const environment = request.nextUrl.searchParams.get('sandbox') === '1' ? 'sandbox' : 'production'
  const url = new URL('https://www.pinterest.com/oauth/')
  url.searchParams.set('client_id', appId)
  url.searchParams.set('redirect_uri', redirectUri)
  url.searchParams.set('response_type', 'code')
  url.searchParams.set('scope', 'boards:read,boards:write,pins:read,pins:write')
  url.searchParams.set('state', state)
  const response = NextResponse.redirect(url)
  response.cookies.set(STATE_COOKIE, `${environment}.${state}`, { ...cookieOptions, maxAge: 600 })
  return response
}
