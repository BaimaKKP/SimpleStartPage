<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { ElMessage } from 'element-plus'
import { api } from '../api/index.js'
import { applyTheme } from '../utils/theme.js'
import SiteLogo from '../components/SiteLogo.vue'
import LoginCard from '../components/admin/LoginCard.vue'
import SiteSettingsTab from '../components/admin/SiteSettingsTab.vue'
import GroupManagerTab from '../components/admin/GroupManagerTab.vue'
import CardManagerTab from '../components/admin/CardManagerTab.vue'

const checking = ref(true)
const authed = ref(false)
const site = ref(null)
const loadingSite = ref(false)
const siteError = ref('')
const activeTab = ref('site')

const settings = computed(
  () => site.value?.settings || { siteName: '', logoPath: '', theme: 'light' }
)
const groups = computed(() => site.value?.groups || [])

async function loadSite() {
  loadingSite.value = true
  siteError.value = ''
  try {
    site.value = await api.getSite()
    document.title = `${site.value.settings?.siteName || '开始页'} · 管理后台`
  } catch (error) {
    siteError.value = error.message
  } finally {
    loadingSite.value = false
  }
}

async function handleLogin() {
  authed.value = true
  activeTab.value = 'site'
  await loadSite()
}

async function handleLogout() {
  try {
    await api.logout()
  } catch {
    // 即使接口失败，也回到未登录状态
  } finally {
    authed.value = false
    site.value = null
    activeTab.value = 'site'
    ElMessage.success('已退出登录')
  }
}

function openFront() {
  window.open('/', '_blank', 'noopener,noreferrer')
}

function handleUnauthorized() {
  if (checking.value) return
  if (!authed.value) return
  authed.value = false
  site.value = null
  ElMessage.warning('登录已过期，请重新登录')
}

onMounted(async () => {
  applyTheme('light')
  document.title = '管理后台'
  window.addEventListener('sp:unauthorized', handleUnauthorized)

  try {
    await api.me()
    authed.value = true
  } catch {
    authed.value = false
  }

  if (authed.value) {
    await loadSite()
  }
  checking.value = false
})

onBeforeUnmount(() => {
  window.removeEventListener('sp:unauthorized', handleUnauthorized)
})
</script>

<template>
  <div class="admin-shell">
    <div v-if="checking" class="admin-checking">
      <el-icon class="is-loading" :size="26"><Loading /></el-icon>
      <span>正在检查登录状态…</span>
    </div>

    <LoginCard v-else-if="!authed" @success="handleLogin" />

    <template v-else>
      <header class="admin-header">
        <div class="admin-header-inner">
          <div class="admin-brand">
            <SiteLogo
              :src="settings.logoPath"
              :name="settings.siteName"
              :size="34"
              :radius="10"
            />
            <div class="brand-text">
              <span class="brand-name">{{ settings.siteName || '开始页' }}</span>
              <span class="brand-sub">管理后台</span>
            </div>
          </div>

          <div class="admin-actions">
            <el-button text @click="openFront">
              <el-icon><TopRight /></el-icon>
              打开前台
            </el-button>
            <el-button text type="danger" @click="handleLogout">
              退出登录
            </el-button>
          </div>
        </div>
      </header>

      <main class="admin-main">
        <el-card
          v-if="loadingSite && !site"
          shadow="never"
          class="admin-panel"
        >
          <div class="admin-loading">
            <el-icon class="is-loading" :size="22"><Loading /></el-icon>
            <span>正在加载站点数据…</span>
          </div>
        </el-card>

        <el-card v-else-if="siteError" shadow="never" class="admin-panel">
          <el-result icon="error" title="数据加载失败" :sub-title="siteError">
            <template #extra>
              <el-button type="primary" @click="loadSite">重新加载</el-button>
            </template>
          </el-result>
        </el-card>

        <el-card v-else-if="site" shadow="never" class="admin-panel">
          <el-tabs v-model="activeTab">
            <el-tab-pane label="站点设置" name="site" lazy>
              <SiteSettingsTab :settings="settings" @refresh="loadSite" />
            </el-tab-pane>
            <el-tab-pane label="分组管理" name="groups" lazy>
              <GroupManagerTab :groups="groups" @refresh="loadSite" />
            </el-tab-pane>
            <el-tab-pane label="卡片管理" name="cards" lazy>
              <CardManagerTab
                :groups="groups"
                @refresh="loadSite"
                @go-groups="activeTab = 'groups'"
              />
            </el-tab-pane>
          </el-tabs>
        </el-card>
      </main>
    </template>
  </div>
</template>

<style scoped>
.admin-shell {
  min-height: 100vh;
  background: #f4f6fa;
}

.admin-checking {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  min-height: 100vh;
  color: #8b95a7;
  font-size: 14px;
}

.admin-header {
  position: sticky;
  top: 0;
  z-index: 20;
  border-bottom: 1px solid #e8ecf4;
  background: rgba(255, 255, 255, 0.88);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
}

.admin-header-inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  max-width: 1120px;
  height: 64px;
  margin: 0 auto;
  padding: 0 24px;
}

.admin-brand {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
}

.brand-text {
  display: flex;
  flex-direction: column;
  min-width: 0;
  line-height: 1.3;
}

.brand-name {
  max-width: 320px;
  overflow: hidden;
  color: #1f2d3d;
  font-size: 15px;
  font-weight: 600;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.brand-sub {
  color: #8b95a7;
  font-size: 12px;
}

.admin-actions {
  display: flex;
  flex: none;
  align-items: center;
  gap: 4px;
}

.admin-main {
  max-width: 1120px;
  margin: 0 auto;
  padding: 26px 24px 64px;
}

.admin-panel {
  border: 1px solid #e8ecf4;
  border-radius: 18px;
  background: #fff;
  box-shadow: 0 18px 40px -34px rgba(30, 52, 110, 0.35);
}

.admin-panel :deep(.el-card__body) {
  padding: 10px 24px 24px;
}

.admin-panel :deep(.el-tabs__header) {
  margin-bottom: 22px;
}

.admin-panel :deep(.el-tabs__nav-wrap::after) {
  height: 1px;
  background: #eef1f6;
}

.admin-panel :deep(.el-tabs__item) {
  height: 48px;
  font-size: 14px;
}

.admin-loading {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  min-height: 300px;
  color: #8b95a7;
  font-size: 14px;
}

@media (max-width: 640px) {
  .admin-header-inner {
    height: 58px;
    padding: 0 16px;
  }

  .brand-name {
    max-width: 140px;
    font-size: 14px;
  }

  .admin-actions :deep(.el-button) {
    padding: 8px 8px;
  }

  .admin-main {
    padding: 16px 12px 48px;
  }

  .admin-panel {
    border-radius: 14px;
  }

  .admin-panel :deep(.el-card__body) {
    padding: 6px 14px 18px;
  }
}
</style>
