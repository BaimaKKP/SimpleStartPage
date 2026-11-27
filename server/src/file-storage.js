import fs from 'node:fs'
import path from 'node:path'
import { randomUUID } from 'node:crypto'
import multer from 'multer'
import { fileTypeFromBuffer } from 'file-type'
import { UPLOAD_DIR } from './config.js'
import { ApiError } from './http.js'

export const MAX_UPLOAD_BYTES = 2 * 1024 * 1024

const ALLOWED_TYPES = new Map([
  ['image/png', 'png'],
  ['image/jpeg', 'jpg'],
  ['image/webp', 'webp'],
  ['image/gif', 'gif']
])

export const uploadSingleImage = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_UPLOAD_BYTES, files: 1 },
  fileFilter: (req, file, callback) => {
    if (!file.mimetype?.startsWith('image/')) {
      return callback(new ApiError(400, 'INVALID_FILE', '只允许上传图片文件'))
    }
    callback(null, true)
  }
}).single('file')

export async function saveUploadedImage(file) {
  if (!file) {
    throw new ApiError(400, 'NO_FILE', '请选择要上传的图片')
  }

  const detected = await fileTypeFromBuffer(file.buffer)
  const extension = detected ? ALLOWED_TYPES.get(detected.mime) : undefined

  if (!extension) {
    throw new ApiError(400, 'INVALID_FILE', '仅支持 PNG、JPG、WebP、GIF 图片')
  }

  const filename = `${randomUUID()}.${extension}`
  await fs.promises.writeFile(path.join(UPLOAD_DIR, filename), file.buffer, { flag: 'wx' })

  return { path: `/uploads/${filename}`, size: file.size }
}

export function removeUpload(publicPath) {
  if (!publicPath || typeof publicPath !== 'string') return

  const filename = path.basename(publicPath)
  if (!/^[A-Za-z0-9-]+\.(png|jpg|jpeg|webp|gif)$/.test(filename)) return

  fs.promises.rm(path.join(UPLOAD_DIR, filename), { force: true }).catch(() => {})
}
