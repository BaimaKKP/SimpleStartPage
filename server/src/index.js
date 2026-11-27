import fs from 'node:fs'
import path from 'node:path'
import express from 'express'
import helmet from 'helmet'
import cookieParser from 'cookie-parser'
import {
  assertConfig,
  JWT_SECRET,
  PORT,
  TRUST_PROXY,
  UPLOAD_DIR,
  WEB_DIST
} from './config.js'
import './db.js'
import { ApiError } from './http.js'
import publicRoutes from './routes/public.js'
import authRoutes from './routes/auth.js'
import adminRoutes from './routes/admin.js'

assertConfig()
if (!JWT_SECRET) process.exit(1)

const app = express()

if (TRUST_PROXY) {
  app.set('trust proxy', 1)
}
app.disable('x-powered-by')

app.use(
  helmet({
    contentSecurityPolicy: {
      useDefaults: true,
      directives: {
        'upgrade-insecure-requests': null,
        'img-src': ["'self'", 'data:']
      }
    }
  })
)
app.use(express.json({ limit: '100kb' }))
app.use(cookieParser())

app.use(
  '/uploads',
  express.static(UPLOAD_DIR, {
    index: false,
    dotfiles: 'ignore',
    maxAge: '30d',
    immutable: true
  })
)

app.use('/api', publicRoutes)
app.use('/api/auth', authRoutes)
app.use('/api/admin', adminRoutes)

app.use('/api', (req, res) => {
  res.status(404).json({
    ok: false,
    error: { code: 'NOT_FOUND', message: '接口不存在' }
  })
})

if (fs.existsSync(WEB_DIST)) {
  const assetsDir = path.join(WEB_DIST, 'assets')
  if (fs.existsSync(assetsDir)) {
    app.use(
      '/assets',
      express.static(assetsDir, { maxAge: '1y', immutable: true, index: false })
    )
  }
  app.use(express.static(WEB_DIST, { index: false }))

  app.get('*', (req, res, next) => {
    if (
      req.path.startsWith('/api') ||
      req.path.startsWith('/uploads') ||
      req.path.startsWith('/assets')
    ) {
      return next()
    }
    res.sendFile(path.join(WEB_DIST, 'index.html'))
  })
} else {
  app.get('/', (req, res) => {
    res.type('text/plain').send('API 已启动。请运行 npm run build 后访问，或使用 npm run dev 启动前端。')
  })
}

app.use((req, res) => {
  res.status(404).json({
    ok: false,
    error: { code: 'NOT_FOUND', message: '资源不存在' }
  })
})

app.use((err, req, res, next) => {
  if (res.headersSent) return next(err)

  if (err instanceof ApiError) {
    return res.status(err.status).json({
      ok: false,
      error: { code: err.code, message: err.message }
    })
  }

  if (err?.name === 'MulterError') {
    const message =
      err.code === 'LIMIT_FILE_SIZE' ? '图片不能超过 2MB' : '图片上传失败，请重试'
    return res.status(400).json({
      ok: false,
      error: { code: 'UPLOAD_ERROR', message }
    })
  }

  if (err?.type === 'entity.parse.failed') {
    return res.status(400).json({
      ok: false,
      error: { code: 'INVALID_JSON', message: '请求内容格式不正确' }
    })
  }

  if (err?.type === 'entity.too.large') {
    return res.status(413).json({
      ok: false,
      error: { code: 'PAYLOAD_TOO_LARGE', message: '请求内容过大' }
    })
  }

  console.error('[server error]', err)
  res.status(500).json({
    ok: false,
    error: { code: 'INTERNAL_ERROR', message: '服务器内部错误' }
  })
})

app.listen(PORT, () => {
  console.log(`[server] API 已启动：http://localhost:${PORT}`)
})
