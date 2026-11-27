import { Router } from 'express'
import db from '../db.js'
import { ok } from '../http.js'

const router = Router()
const THEMES = new Set(['light', 'dark', 'coast'])

router.get('/site', (req, res) => {
  const settingRows = db.prepare('SELECT key, value FROM settings').all()
  const settingMap = Object.fromEntries(settingRows.map((row) => [row.key, row.value]))

  const groups = db
    .prepare('SELECT id, title, sort_order FROM groups ORDER BY sort_order ASC, id ASC')
    .all()

  const cards = db
    .prepare(
      `SELECT id, group_id, title, description, url, icon_path, sort_order
       FROM cards
       ORDER BY group_id ASC, sort_order ASC, id ASC`
    )
    .all()

  const cardsByGroup = new Map()
  for (const card of cards) {
    const list = cardsByGroup.get(card.group_id) || []
    list.push({
      id: card.id,
      title: card.title,
      description: card.description,
      url: card.url,
      iconPath: card.icon_path || ''
    })
    cardsByGroup.set(card.group_id, list)
  }

  const theme = THEMES.has(settingMap.theme) ? settingMap.theme : 'light'

  ok(res, {
    settings: {
      siteName: settingMap.site_name || '',
      logoPath: settingMap.logo_path || '',
      theme
    },
    groups: groups.map((group) => ({
      id: group.id,
      title: group.title,
      cards: cardsByGroup.get(group.id) || []
    }))
  })
})

export default router
