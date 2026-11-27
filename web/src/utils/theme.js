export const THEMES = [
  {
    id: 'light',
    label: '晨雾白',
    description: '干净通透，适合日常使用',
    swatches: ['#f6f8fc', '#ffffff', '#4f7cff'],
    preview:
      'radial-gradient(120% 90% at 50% 0%, #e8efff 0%, #f6f8fc 58%)'
  },
  {
    id: 'dark',
    label: '深空黑',
    description: '低亮度，夜间浏览更舒适',
    swatches: ['#0e1014', '#171a21', '#7ea2ff'],
    preview:
      'radial-gradient(120% 90% at 50% 0%, #1b2540 0%, #0e1014 62%)'
  },
  {
    id: 'coast',
    label: '海岸蓝',
    description: '渐变背景与轻玻璃卡片',
    swatches: ['#eef6ff', '#e3f8fb', '#2f6bff'],
    preview:
      'linear-gradient(135deg, #eaf3ff 0%, #e3f8fb 55%, #eef4ff 100%)'
  }
]

export const THEME_IDS = THEMES.map((theme) => theme.id)

export function applyTheme(theme) {
  const next = THEME_IDS.includes(theme) ? theme : 'light'
  document.documentElement.dataset.theme = next
  document.documentElement.classList.toggle('dark', next === 'dark')
}
