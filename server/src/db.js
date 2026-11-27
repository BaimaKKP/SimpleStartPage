import fs from 'node:fs'
import path from 'node:path'
import bcrypt from 'bcryptjs'
import Database from 'better-sqlite3'
import {
  ADMIN_PASSWORD,
  ADMIN_USERNAME,
  DATA_DIR,
  SEED_DEMO,
  UPLOAD_DIR
} from './config.js'

fs.mkdirSync(DATA_DIR, { recursive: true })
fs.mkdirSync(UPLOAD_DIR, { recursive: true })

const db = new Database(path.join(DATA_DIR, 'app.db'))
db.pragma('journal_mode = WAL')
db.pragma('foreign_keys = ON')
db.exec(fs.readFileSync(new URL('./schema.sql', import.meta.url), 'utf8'))

function seedSettings() {
  const insert = db.prepare('INSERT OR IGNORE INTO settings (key, value) VALUES (?, ?)')
  const defaults = {
    site_name: '开始页',
    logo_path: '',
    theme: 'light'
  }
  for (const [key, value] of Object.entries(defaults)) {
    insert.run(key, value)
  }
}

function seedAdmin() {
  const { count } = db.prepare('SELECT COUNT(*) AS count FROM admin_users').get()
  if (count > 0) return

  if (!ADMIN_PASSWORD || ADMIN_PASSWORD.length < 10) {
    throw new Error(
      '首次启动需要在 .env 中设置 ADMIN_PASSWORD（至少 10 个字符），用于创建管理员账号。'
    )
  }

  const passwordHash = bcrypt.hashSync(ADMIN_PASSWORD, 10)
  db.prepare('INSERT INTO admin_users (username, password_hash) VALUES (?, ?)').run(
    ADMIN_USERNAME,
    passwordHash
  )
  console.log(`[db] 已创建管理员账号：${ADMIN_USERNAME}`)
}

function seedDemoData() {
  // 示例数据只在首次初始化时写入。使用标记避免管理员删空分组后重启又被回填。
  const seeded = db
    .prepare("SELECT value FROM settings WHERE key = 'demo_seeded'")
    .get()?.value === '1'
  if (seeded) return

  const { count } = db.prepare('SELECT COUNT(*) AS count FROM groups').get()
  const shouldSeed = count === 0 && SEED_DEMO

  const demoGroups = [
    {
      title: '常用推荐',
      cards: [
        ['GitHub', '全球最大的代码托管与协作平台', 'https://github.com'],
        ['Vue.js', '渐进式 JavaScript 前端框架', 'https://cn.vuejs.org'],
        ['Element Plus', '基于 Vue 3 的组件库', 'https://element-plus.org/zh-CN/']
      ]
    },
    {
      title: '开发工具',
      cards: [
        ['MDN', 'Web 技术权威文档', 'https://developer.mozilla.org/zh-CN/'],
        ['Can I use', '浏览器特性兼容性查询', 'https://caniuse.com/'],
        ['npm', 'JavaScript 包管理仓库', 'https://www.npmjs.com/']
      ]
    }
  ]

  const insertGroup = db.prepare('INSERT INTO groups (title, sort_order) VALUES (?, ?)')
  const insertCard = db.prepare(
    'INSERT INTO cards (group_id, title, description, url, sort_order) VALUES (?, ?, ?, ?, ?)'
  )

  if (shouldSeed) {
    db.transaction(() => {
      demoGroups.forEach((group, groupIndex) => {
        const result = insertGroup.run(group.title, groupIndex)
        group.cards.forEach((card, cardIndex) => {
          insertCard.run(result.lastInsertRowid, card[0], card[1], card[2], cardIndex)
        })
      })
    })()
  }

  db.prepare(
    `INSERT INTO settings (key, value, updated_at)
     VALUES ('demo_seeded', '1', datetime('now'))
     ON CONFLICT(key) DO UPDATE SET value = '1', updated_at = excluded.updated_at`
  ).run()

  if (shouldSeed) {
    console.log('[db] 已写入示例分组和卡片（可在后台删除）')
  }
}

seedSettings()
seedAdmin()
seedDemoData()

export default db
