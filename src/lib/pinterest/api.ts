import type { PinterestSession } from './session'

const API = 'https://api.pinterest.com/v5'
const SANDBOX_API = 'https://api-sandbox.pinterest.com/v5'

export function pinterestConfig() {
  const appId = process.env.PINTEREST_APP_ID || '1648900'
  const appSecret = process.env.PINTEREST_APP_SECRET
  const site = process.env.NEXT_PUBLIC_SITE_URL
  if (!appId || !appSecret || !site) throw new Error('Pinterest configuration is missing')
  return {
    appId,
    appSecret,
    redirectUri: new URL('/api/pinterest/callback', site).toString(),
  }
}

async function tokenRequest(body: URLSearchParams, environment: 'sandbox' | 'production') {
  const { appId, appSecret } = pinterestConfig()
  const result = await fetch(`${environment === 'sandbox' ? SANDBOX_API : API}/oauth/token`, {
    method: 'POST',
    headers: {
      Authorization: `Basic ${Buffer.from(`${appId}:${appSecret}`).toString('base64')}`,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body,
    cache: 'no-store',
  })
  if (!result.ok) throw new Error(`Pinterest token request failed (${result.status})`)
  const token: unknown = await result.json()
  if (
    !token ||
    typeof token !== 'object' ||
    !('access_token' in token) ||
    typeof token.access_token !== 'string' ||
    !('refresh_token' in token) ||
    typeof token.refresh_token !== 'string' ||
    !('expires_in' in token) ||
    typeof token.expires_in !== 'number'
  ) {
    throw new Error('Pinterest did not return the expected tokens')
  }
  return {
    accessToken: token.access_token,
    refreshToken: token.refresh_token,
    expiresAt: Date.now() + token.expires_in * 1000,
    environment,
  } satisfies PinterestSession
}

export function exchangeCode(code: string, environment: 'sandbox' | 'production' = 'production') {
  return tokenRequest(
    new URLSearchParams({
      grant_type: 'authorization_code',
      code,
      redirect_uri: pinterestConfig().redirectUri,
    }),
    environment,
  )
}

export async function freshSession(session: PinterestSession) {
  if (session.expiresAt > Date.now() + 5 * 60 * 1000) return session
  return tokenRequest(
    new URLSearchParams({ grant_type: 'refresh_token', refresh_token: session.refreshToken }),
    session.environment === 'sandbox' ? 'sandbox' : 'production',
  )
}

export async function pinterestRequest(
  path: string,
  session: PinterestSession,
  init?: RequestInit,
) {
  const response = await fetch(`${session.environment === 'sandbox' ? SANDBOX_API : API}${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${session.accessToken}`,
      ...(init?.headers || {}),
    },
    cache: 'no-store',
  })
  if (!response.ok) {
    const detail = await response.json().catch(() => null)
    const code = detail && typeof detail === 'object' && 'code' in detail ? detail.code : null
    const message = detail && typeof detail === 'object' && 'message' in detail ? detail.message : null
    throw new Error(
      `Pinterest API request failed (${response.status})` +
        (typeof code === 'number' ? `, code ${code}` : '') +
        (typeof message === 'string' ? `: ${message.slice(0, 200)}` : ''),
    )
  }
  return response.json() as Promise<unknown>
}
