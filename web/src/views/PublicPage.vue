<script setup>
import { computed, onMounted, ref } from 'vue'
import { api } from '../api/index.js'
import { applyTheme } from '../utils/theme.js'
import SiteLogo from '../components/SiteLogo.vue'
import SiteCard from '../components/SiteCard.vue'

const site = ref(null)
const loading = ref(true)
const error = ref('')

const settings = computed(
  () => site.value?.settings || { siteName: '', logoPath: '', theme: 'light' }
)

const visibleGroups = computed(() =>
  (site.value?.groups || []).filter((group) => group.cards.length > 0)
)

async function load() {
  loading.value = true
  error.value = ''
  try {
    const data = await api.getSite()
    site.value = data
    applyTheme(data.settings?.theme)
    document.title = data.settings?.siteName || '开始页'
  } catch (err) {
    error.value = err.message
  } finally {
    loading.value = false
  }
}

onMounted(load)
</script>

<template>
  <div class="public-page">
    <main class="page-inner">
      <template v-if="loading">
        <el-skeleton animated>
          <template #template>
            <div class="skeleton-hero">
              <el-skeleton-item variant="image" class="skeleton-logo" />
              <el-skeleton-item variant="h1" class="skeleton-title" />
            </div>
            <el-skeleton-item variant="text" class="skeleton-group-title" />
            <div class="skeleton-grid">
              <el-skeleton-item
                v-for="index in 6"
                :key="index"
                variant="rect"
                class="skeleton-card"
              />
            </div>
          </template>
        </el-skeleton>
      </template>

      <template v-else-if="error">
        <div class="state-panel">
          <el-result icon="error" title="页面加载失败" :sub-title="error">
            <template #extra>
              <el-button type="primary" @click="load">重新加载</el-button>
            </template>
          </el-result>
        </div>
      </template>

      <template v-else>
        <header class="hero">
          <SiteLogo
            :src="settings.logoPath"
            :name="settings.siteName"
            :size="76"
            :radius="22"
          />
          <h1 class="hero-title">{{ settings.siteName || '开始页' }}</h1>
        </header>

        <template v-if="visibleGroups.length">
          <section
            v-for="group in visibleGroups"
            :key="group.id"
            class="site-group"
          >
            <div class="group-heading">
              <span class="group-accent" aria-hidden="true"></span>
              <h2>{{ group.title }}</h2>
            </div>
            <el-divider class="group-divider" />
            <div class="card-grid">
              <SiteCard
                v-for="card in group.cards"
                :key="card.id"
                :card="card"
              />
            </div>
          </section>
        </template>

        <div v-else class="state-panel">
          <el-empty description="管理员还没有配置任何网站" />
        </div>
      </template>
    </main>
  </div>
</template>

<style scoped>
.public-page {
  min-height: 100vh;
  background: var(--sp-page-bg);
  color: var(--sp-text);
  transition:
    background 0.3s ease,
    color 0.3s ease;
}

.page-inner {
  --sp-grid-cols: 6;
  max-width: 1520px;
  margin: 0 auto;
  padding: 78px 24px 104px;
}

.hero {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 18px;
  margin-bottom: 58px;
  text-align: center;
  animation: fade-up 0.45s ease both;
}

.hero-title {
  color: var(--sp-text);
  font-size: clamp(26px, 4vw, 34px);
  font-weight: 700;
  letter-spacing: 0.015em;
  line-height: 1.25;
}

.site-group {
  animation: fade-up 0.45s ease both;
}

.site-group + .site-group {
  margin-top: 46px;
}

.site-group:nth-of-type(2) {
  animation-delay: 0.04s;
}

.site-group:nth-of-type(3) {
  animation-delay: 0.08s;
}

.site-group:nth-of-type(n + 4) {
  animation-delay: 0.12s;
}

.group-heading {
  display: flex;
  align-items: center;
  gap: 10px;
}

.group-heading h2 {
  color: var(--sp-text);
  font-size: 18px;
  font-weight: 600;
  letter-spacing: 0.01em;
  line-height: 1.4;
}

.group-accent {
  display: block;
  width: 4px;
  height: 18px;
  border-radius: 999px;
  background: var(--sp-accent);
}

.group-divider {
  margin: 12px 0 20px;
  --el-border-color: var(--sp-line);
}

.card-grid {
  display: grid;
  grid-template-columns: repeat(var(--sp-grid-cols), minmax(0, 1fr));
  gap: 16px;
}

.state-panel {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 42vh;
}

.skeleton-hero {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 18px;
  margin-bottom: 56px;
}

.skeleton-logo {
  width: 76px;
  height: 76px;
  border-radius: 22px;
}

.skeleton-title {
  width: 180px;
  height: 32px;
  border-radius: 8px;
}

.skeleton-group-title {
  width: 120px;
  height: 20px;
  margin-bottom: 20px;
  border-radius: 6px;
}

.skeleton-grid {
  display: grid;
  grid-template-columns: repeat(var(--sp-grid-cols), minmax(0, 1fr));
  gap: 16px;
}

.skeleton-card {
  height: 88px;
  border-radius: 16px;
}

/* 固定比例列：宽屏最多 6 列，卡片不会随数量变少而拉伸 */
@media (max-width: 1279px) {
  .page-inner {
    --sp-grid-cols: 5;
  }
}

@media (max-width: 1159px) {
  .page-inner {
    --sp-grid-cols: 4;
  }
}

@media (max-width: 879px) {
  .page-inner {
    --sp-grid-cols: 3;
  }
}

@media (max-width: 719px) {
  .page-inner {
    --sp-grid-cols: 2;
  }
}

@media (max-width: 479px) {
  .page-inner {
    --sp-grid-cols: 1;
  }
}

@keyframes fade-up {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@media (max-width: 640px) {
  .page-inner {
    padding: 48px 16px 76px;
  }

  .hero {
    gap: 14px;
    margin-bottom: 42px;
  }

  .site-group + .site-group {
    margin-top: 38px;
  }

  .card-grid {
    gap: 12px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .hero,
  .site-group {
    animation: none;
  }

  .site-group:nth-of-type(n) {
    animation-delay: 0s;
  }
}
</style>
