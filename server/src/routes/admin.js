import { Router } from 'express'
import { z } from 'zod'
import db from '../db.js'
import { requireAuth } from '../auth.js'
import { ApiError, asyncHandler, ok, parse } from '../http.js'
import {
  removeUpload,
  saveUploadedImage,
  uploadSingleImage
} from '../file-storage.js'

const router = Router()
router.use(requireAuth)

const uploadPathSchema = z
  .string()
  .trim()
  .regex(
    /^\/uploads\/[A-Za-z0-9-]+\.(png|jpg|jpeg|webp|gif)$/,
    '图片路径不合法'
  )

const iconPathSchema = z
  .union([z.literal(''), uploadPathSchema, z.null()])
  .optional()
  .transform((value) => value || null)

const urlSchema = z
  .string()
  .trim()
  .min(1, '链接不能为空')
  .max(500, '链接最多 500 个字符')
  .refine(
    (value) => {
      try {
        const url = new URL(value)
        return (
          (url.protocol === 'http:' || url.protocol === 'https:') &&
          Boolean(url.hostname)
        )
      } catch {
        return false
      }
    },
    { message: '链接必须是 http:// 或 https:// 地址' }
  )

const settingsSchema = z.object({
  siteName: z
    .string()
    .trim()
    .min(1, '站点名称不能为空')
    .max(40, '站点名称最多 40 个字符'),
  logoPath: z
    .union([z.literal(''), uploadPathSchema, z.null()])
    .transform((value) => value || ''),
  theme: z.enum(['light', 'dark', 'coast'])
})

const groupSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, '分组名称不能为空')
    .max(30, '分组名称最多 30 个字符')
})

const cardSchema = z.object({
  groupId: z.coerce.number().int().positive('请选择分组'),
  title: z
    .string()
    .trim()
    .min(1, '卡片标题不能为空')
    .max(40, '卡片标题最多 40 个字符'),
  description: z
    .string()
    .trim()
    .max(120, '说明文字最多 120 个字符')
    .optional()
    .default(''),
  url: urlSchema,
  iconPath: iconPathSchema
})

const orderSchema = z.object({
  ids: z.array(z.coerce.number().int().positive()).min(1, '排序数据不能为空')
})

const cardOrderSchema = z.object({
  groupId: z.coerce.number().int().positive('分组不合法'),
  ids: z.array(z.coerce.number().int().positive()).min(1, '排序数据不能为空')
})

function parseId(raw) {
  const id = Number(raw)
  if (!Number.isInteger(id) || id <= 0) {
    throw new ApiError(400, 'INVALID_ID', '参数不合法')
  }
  return id
}

function getGroupOrThrow(id) {
  const group = db.prepare('SELECT id FROM groups WHERE id = ?').get(id)
  if (!group) throw new ApiError(404, 'GROUP_NOT_FOUND', '分组不存在')
  return group
}

function nextSortOrder(groupId) {
  return db
    .prepare('SELECT COALESCE(MAX(sort_order), -1) + 1 AS next FROM cards WHERE group_id = ?')
    .get(groupId).next
}

function getCardOrThrow(id) {
  const card = db.prepare('SELECT * FROM cards WHERE id = ?').get(id)
  if (!card) throw new ApiError(404, 'CARD_NOT_FOUND', '卡片不存在')
  return card
}

router.put(
  '/settings',
  asyncHandler((req, res) => {
    const data = parse(settingsSchema, req.body)
    const previousLogo = db
      .prepare("SELECT value FROM settings WHERE key = 'logo_path'")
      .get()?.value

    const upsert = db.prepare(
      `INSERT INTO settings (key, value, updated_at)
       VALUES (?, ?, datetime('now'))
       ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at`
    )

    db.transaction(() => {
      upsert.run('site_name', data.siteName)
      upsert.run('logo_path', data.logoPath)
      upsert.run('theme', data.theme)
    })()

    if (previousLogo && previousLogo !== data.logoPath) {
      removeUpload(previousLogo)
    }

    ok(res, data)
  })
)

router.post(
  '/upload',
  uploadSingleImage,
  asyncHandler(async (req, res) => {
    const saved = await saveUploadedImage(req.file)
    ok(res, saved, 201)
  })
)

router.post(
  '/groups',
  asyncHandler((req, res) => {
    const { title } = parse(groupSchema, req.body)
    const nextOrder = db
      .prepare('SELECT COALESCE(MAX(sort_order), -1) + 1 AS next FROM groups')
      .get().next

    const result = db
      .prepare('INSERT INTO groups (title, sort_order) VALUES (?, ?)')
      .run(title, nextOrder)

    ok(res, { id: result.lastInsertRowid, title }, 201)
  })
)

// 必须放在 /groups/:id 之前，避免 order 被当成 id
router.put(
  '/groups/order',
  asyncHandler((req, res) => {
    const { ids } = parse(orderSchema, req.body)
    const rows = db.prepare('SELECT id FROM groups').all()

    if (rows.length !== ids.length) {
      throw new ApiError(409, 'STALE_ORDER', '分组数据已变化，请刷新后重试')
    }

    const existingIds = new Set(rows.map((row) => row.id))
    if (!ids.every((id) => existingIds.has(id))) {
      throw new ApiError(409, 'STALE_ORDER', '分组数据已变化，请刷新后重试')
    }

    const update = db.prepare(
      "UPDATE groups SET sort_order = ?, updated_at = datetime('now') WHERE id = ?"
    )
    db.transaction(() => {
      ids.forEach((id, index) => update.run(index, id))
    })()

    ok(res, { ids })
  })
)

router.put(
  '/groups/:id',
  asyncHandler((req, res) => {
    const id = parseId(req.params.id)
    const { title } = parse(groupSchema, req.body)
    getGroupOrThrow(id)

    db.prepare("UPDATE groups SET title = ?, updated_at = datetime('now') WHERE id = ?").run(
      title,
      id
    )
    ok(res, { id, title })
  })
)

router.delete(
  '/groups/:id',
  asyncHandler((req, res) => {
    const id = parseId(req.params.id)
    getGroupOrThrow(id)

    const iconRows = db
      .prepare(
        "SELECT icon_path FROM cards WHERE group_id = ? AND icon_path IS NOT NULL AND icon_path <> ''"
      )
      .all(id)

    db.prepare('DELETE FROM groups WHERE id = ?').run(id)
    for (const row of iconRows) removeUpload(row.icon_path)

    ok(res, { id, deleted: true })
  })
)

router.post(
  '/cards',
  asyncHandler((req, res) => {
    const data = parse(cardSchema, req.body)
    getGroupOrThrow(data.groupId)

    const result = db
      .prepare(
        `INSERT INTO cards (group_id, title, description, url, icon_path, sort_order)
         VALUES (?, ?, ?, ?, ?, ?)`
      )
      .run(
        data.groupId,
        data.title,
        data.description,
        data.url,
        data.iconPath,
        nextSortOrder(data.groupId)
      )

    ok(
      res,
      {
        id: result.lastInsertRowid,
        groupId: data.groupId,
        title: data.title,
        description: data.description,
        url: data.url,
        iconPath: data.iconPath || ''
      },
      201
    )
  })
)

// 必须放在 /cards/:id 之前
router.put(
  '/cards/order',
  asyncHandler((req, res) => {
    const { groupId, ids } = parse(cardOrderSchema, req.body)
    getGroupOrThrow(groupId)

    const rows = db.prepare('SELECT id FROM cards WHERE group_id = ?').all(groupId)
    if (rows.length !== ids.length) {
      throw new ApiError(409, 'STALE_ORDER', '卡片数据已变化，请刷新后重试')
    }

    const existingIds = new Set(rows.map((row) => row.id))
    if (!ids.every((id) => existingIds.has(id))) {
      throw new ApiError(409, 'STALE_ORDER', '卡片数据已变化，请刷新后重试')
    }

    const update = db.prepare(
      "UPDATE cards SET sort_order = ?, updated_at = datetime('now') WHERE id = ?"
    )
    db.transaction(() => {
      ids.forEach((id, index) => update.run(index, id))
    })()

    ok(res, { groupId, ids })
  })
)

router.put(
  '/cards/:id',
  asyncHandler((req, res) => {
    const id = parseId(req.params.id)
    const data = parse(cardSchema, req.body)
    const existing = getCardOrThrow(id)

    if (data.groupId !== existing.group_id) {
      getGroupOrThrow(data.groupId)
    }

    const sortOrder =
      data.groupId === existing.group_id
        ? existing.sort_order
        : nextSortOrder(data.groupId)

    db.prepare(
      `UPDATE cards
       SET group_id = ?, title = ?, description = ?, url = ?, icon_path = ?,
           sort_order = ?, updated_at = datetime('now')
       WHERE id = ?`
    ).run(
      data.groupId,
      data.title,
      data.description,
      data.url,
      data.iconPath,
      sortOrder,
      id
    )

    if (existing.icon_path && existing.icon_path !== data.iconPath) {
      removeUpload(existing.icon_path)
    }

    ok(res, {
      id,
      groupId: data.groupId,
      title: data.title,
      description: data.description,
      url: data.url,
      iconPath: data.iconPath || ''
    })
  })
)

router.delete(
  '/cards/:id',
  asyncHandler((req, res) => {
    const id = parseId(req.params.id)
    const card = getCardOrThrow(id)

    db.prepare('DELETE FROM cards WHERE id = ?').run(id)
    if (card.icon_path) removeUpload(card.icon_path)

    ok(res, { id, deleted: true })
  })
)

export default router
