import path from 'node:path'
import { fileURLToPath } from 'node:url'
import dotenv from 'dotenv'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

export const SERVER_DIR = path.resolve(__dirname, '..')
export const ROOT_DIR = path.resolve(SERVER_DIR, '..')

dotenv.config({ path: path.join(ROOT_DIR, '.env') })

export const PORT = Number(process.env.PORT) || 3000
export const JWT_SECRET = process.env.JWT_SECRET || ''
export const COOKIE_SECURE = process.env.COOKIE_SECURE === 'true'
export const ADMIN_USERNAME = (process.env.ADMIN_USERNAME || 'admin').trim()
export const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || ''
export const SEED_DEMO = process.env.SEED_DEMO !== 'false'
export const TRUST_PROXY = process.env.TRUST_PROXY === 'true'

export const DATA_DIR = path.join(SERVER_DIR, 'data')
export const UPLOAD_DIR = path.join(SERVER_DIR, 'uploads')
export const WEB_DIST = path.join(ROOT_DIR, 'web', 'dist')

export function assertConfig() {
  if (!JWT_SECRET || JWT_SECRET.length < 32) {
    throw new Error(
      'JWT_SECRET 未配置或长度不足 32 个字符。请复制 .env.example 为 .env，并生成一个随机密钥。'
    )
  }
}
