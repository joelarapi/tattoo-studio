import { createCipheriv, createDecipheriv, createHash, randomBytes } from 'node:crypto'

import type { NextRequest } from 'next/server'

import { hasRole } from '@/access'
import { getPayloadClient } from '@/lib/payload'

export const TOKEN_COOKIE = 'londonink_pinterest_connection'
export const STATE_COOKIE = 'londonink_pinterest_state'
const COOKIE_AGE = 60 * 60 * 24 * 60

export type PinterestSession = {
  accessToken: string
  refreshToken: string
  expiresAt: number
  environment?: 'sandbox' | 'production'
}

function key() {
  if (!process.env.PAYLOAD_SECRET) throw new Error('PAYLOAD_SECRET is required')
  return createHash('sha256').update(`pinterest:${process.env.PAYLOAD_SECRET}`).digest()
}

export function encryptSession(session: PinterestSession) {
  const iv = randomBytes(12)
  const cipher = createCipheriv('aes-256-gcm', key(), iv)
  const data = Buffer.concat([cipher.update(JSON.stringify(session)), cipher.final()])
  return Buffer.concat([iv, cipher.getAuthTag(), data]).toString('base64url')
}

export function decryptSession(value?: string): PinterestSession | null {
  if (!value) return null
  try {
    const data = Buffer.from(value, 'base64url')
    const decipher = createDecipheriv('aes-256-gcm', key(), data.subarray(0, 12))
    decipher.setAuthTag(data.subarray(12, 28))
    const session: unknown = JSON.parse(
      Buffer.concat([decipher.update(data.subarray(28)), decipher.final()]).toString(),
    )
    if (
      typeof session === 'object' &&
      session !== null &&
      'accessToken' in session &&
      typeof session.accessToken === 'string' &&
      'refreshToken' in session &&
      typeof session.refreshToken === 'string' &&
      'expiresAt' in session &&
      typeof session.expiresAt === 'number'
    ) {
      return session as PinterestSession
    }
  } catch {
    // An invalid or old cookie simply requires reconnecting.
  }
  return null
}

export const cookieOptions = {
  httpOnly: true,
  sameSite: 'lax' as const,
  secure: process.env.NODE_ENV === 'production',
  path: '/',
  maxAge: COOKIE_AGE,
}

export async function authorizedEditor(request: NextRequest) {
  const payload = await getPayloadClient()
  const { user } = await payload.auth({ headers: request.headers })
  return hasRole(user, 'admin', 'editor')
}

export function sameOrigin(request: NextRequest) {
  const origin = request.headers.get('origin')
  return origin === request.nextUrl.origin
}
