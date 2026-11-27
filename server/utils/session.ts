import { createHmac } from 'node:crypto'
import type { H3Event } from 'h3'
import { eq } from 'drizzle-orm'
import { db } from '../db'
import { users } from '../db/schema'
import type { SessionUser, UserRole } from '../../shared/types/workflow'

const COOKIE_NAME = 'workflow_session'

function getSecret(): string {
  return process.env.AUTH_SECRET || 'super-secret-workflow-session-key-2026'
}

function signPayload(payload: string): string {
  return createHmac('sha256', getSecret()).update(payload).digest('hex')
}

export function setSessionCookie(event: H3Event, userId: number) {
  const payload = String(userId)
  const signature = signPayload(payload)
  const token = `${payload}.${signature}`

  setCookie(event, COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * 24 * 7 // 7 дней
  })
}

export function clearSessionCookie(event: H3Event) {
  deleteCookie(event, COOKIE_NAME, { path: '/' })
}

export async function getSessionUser(event: H3Event): Promise<SessionUser | null> {
  const token = getCookie(event, COOKIE_NAME)
  if (!token) return null

  const parts = token.split('.')
  const payload = parts.at(0)
  const signature = parts.at(1)
  if (!payload || !signature) return null

  if (signPayload(payload) !== signature) return null

  const userId = Number(payload)
  if (!Number.isInteger(userId) || userId <= 0) return null

  const rows = await db.select().from(users).where(eq(users.id, userId)).limit(1)
  const user = rows.at(0)

  if (!user || !user.isActive) return null

  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role as UserRole,
    isActive: user.isActive,
    customerId: user.customerId ?? null
  }
}

export async function requireAuth(event: H3Event, allowedRoles?: UserRole[]): Promise<SessionUser> {
  const user = event.context.user as SessionUser | null | undefined
  if (!user) {
    throw createError({
      statusCode: 401,
      statusMessage: 'Сессия недействительна или истекла. Выполните вход.'
    })
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    throw createError({
      statusCode: 403,
      statusMessage: 'Недостаточно прав для выполнения этого действия.'
    })
  }

  return user
}
