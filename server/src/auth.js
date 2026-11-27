import jwt from 'jsonwebtoken'
import { COOKIE_SECURE, JWT_SECRET } from './config.js'
import { ApiError } from './http.js'

export const COOKIE_NAME = 'sp_admin'
export const TOKEN_TTL_SECONDS = 2 * 60 * 60

const baseCookieOptions = {
  httpOnly: true,
  sameSite: 'strict',
  secure: COOKIE_SECURE,
  path: '/'
}

export function signToken(admin) {
  return jwt.sign(
    { sub: String(admin.id), username: admin.username },
    JWT_SECRET,
    { expiresIn: TOKEN_TTL_SECONDS, algorithm: 'HS256' }
  )
}

export function setAuthCookie(res, token) {
  res.cookie(COOKIE_NAME, token, {
    ...baseCookieOptions,
    maxAge: TOKEN_TTL_SECONDS * 1000
  })
}

export function clearAuthCookie(res) {
  res.clearCookie(COOKIE_NAME, baseCookieOptions)
}

export function requireAuth(req, res, next) {
  const token = req.cookies?.[COOKIE_NAME]
  if (!token) {
    return next(new ApiError(401, 'UNAUTHORIZED', '请先登录'))
  }

  try {
    const payload = jwt.verify(token, JWT_SECRET, { algorithms: ['HS256'] })
    req.admin = { id: Number(payload.sub), username: payload.username }
    next()
  } catch {
    next(new ApiError(401, 'UNAUTHORIZED', '登录已过期，请重新登录'))
  }
}
