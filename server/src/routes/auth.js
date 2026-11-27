import { Router } from 'express'
import bcrypt from 'bcryptjs'
import { z } from 'zod'
import db from '../db.js'
import {
  clearAuthCookie,
  requireAuth,
  setAuthCookie,
  signToken
} from '../auth.js'
import { ApiError, asyncHandler, ok, parse } from '../http.js'
import rateLimit from 'express-rate-limit'

const router = Router()

// 仅用于避免“用户不存在”时显著缩短响应时间
const DUMMY_HASH = bcrypt.hashSync('simple-start-page-dummy-password', 10)

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  skipSuccessfulRequests: true,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    res.status(429).json({
      ok: false,
      error: { code: 'RATE_LIMITED', message: '尝试次数过多，请 15 分钟后再试' }
    })
  }
})

const loginSchema = z.object({
  username: z.string().trim().min(1, '请输入用户名').max(50, '用户名过长'),
  password: z.string().min(1, '请输入密码').max(200, '密码过长')
})

router.post(
  '/login',
  loginLimiter,
  asyncHandler((req, res) => {
    const { username, password } = parse(loginSchema, req.body)

    const admin = db
      .prepare('SELECT id, username, password_hash FROM admin_users WHERE username = ?')
      .get(username)

    const valid = bcrypt.compareSync(password, admin?.password_hash || DUMMY_HASH)

    if (!admin || !valid) {
      throw new ApiError(401, 'INVALID_CREDENTIALS', '用户名或密码错误')
    }

    setAuthCookie(res, signToken(admin))
    ok(res, { username: admin.username })
  })
)

router.post('/logout', (req, res) => {
  clearAuthCookie(res)
  ok(res, { loggedOut: true })
})

router.get(
  '/me',
  requireAuth,
  asyncHandler((req, res) => {
    ok(res, { username: req.admin.username })
  })
)

export default router
