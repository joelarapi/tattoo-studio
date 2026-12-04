import type { NextRequest } from 'next/server'
import { NextResponse } from 'next/server'

import { authorizedEditor, sameOrigin, TOKEN_COOKIE } from '@/lib/pinterest/session'

export async function POST(request: NextRequest) {
  if (!sameOrigin(request) || !(await authorizedEditor(request))) {
    return new Response('Unauthorized', { status: 401 })
  }
  const response = NextResponse.redirect(
    new URL('/pinterest?status=disconnected', request.url),
    303,
  )
  response.cookies.delete(TOKEN_COOKIE)
  return response
}
