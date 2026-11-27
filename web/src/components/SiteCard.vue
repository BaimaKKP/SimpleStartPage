<script setup>
import { computed } from 'vue'

const props = defineProps({
  card: { type: Object, required: true }
})

const tintClass = computed(() => `tint-${Number(props.card.id) % 5}`)
const initial = computed(() => {
  const text = (props.card.title || '').trim()
  return text ? text.charAt(0).toUpperCase() : '?'
})
</script>

<template>
  <a
    class="site-link"
    :href="card.url"
    target="_blank"
    rel="noopener noreferrer"
    :aria-label="`打开 ${card.title}`"
  >
    <el-card shadow="never" class="site-card">
      <div class="card-content">
        <div
          class="site-icon"
          :class="[tintClass, { 'has-image': Boolean(card.iconPath) }]"
        >
          <img v-if="card.iconPath" :src="card.iconPath" alt="" loading="lazy" />
          <span v-else aria-hidden="true">{{ initial }}</span>
        </div>
        <div class="card-meta">
          <div class="card-title">{{ card.title }}</div>
          <p v-if="card.description" class="card-desc">
            {{ card.description }}
          </p>
        </div>
      </div>
    </el-card>
  </a>
</template>

<style scoped>
.site-link {
  display: block;
  border-radius: 16px;
  outline: none;
  transition: transform 0.2s ease;
}

.site-link:hover {
  transform: translateY(-3px);
}

.site-link:focus-visible {
  outline: 2px solid var(--sp-accent);
  outline-offset: 3px;
}

.site-card {
  height: 100%;
  border: 1px solid var(--sp-card-border);
  border-radius: 16px;
  background: var(--sp-card-bg);
  box-shadow: var(--sp-card-shadow);
  transition:
    box-shadow 0.2s ease,
    border-color 0.2s ease,
    background 0.3s ease;
}

.site-link:hover .site-card {
  border-color: var(--sp-card-border-hover);
  box-shadow: var(--sp-card-shadow-hover);
}

.site-card :deep(.el-card__body) {
  height: 100%;
  padding: 18px;
}

.card-content {
  display: flex;
  align-items: flex-start;
  gap: 14px;
}

.site-icon {
  display: flex;
  flex: none;
  align-items: center;
  justify-content: center;
  width: 46px;
  height: 46px;
  overflow: hidden;
  border-radius: 12px;
  color: #fff;
  font-size: 19px;
  font-weight: 700;
  line-height: 1;
  user-select: none;
}

.site-icon.has-image {
  padding: 6px;
  background: var(--sp-icon-image-bg);
}

.site-icon img {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.tint-0 {
  background: linear-gradient(135deg, #5b8cff 0%, #7f6bff 100%);
}

.tint-1 {
  background: linear-gradient(135deg, #22b8a7 0%, #3ddad7 100%);
}

.tint-2 {
  background: linear-gradient(135deg, #ff9f43 0%, #ff6b6b 100%);
}

.tint-3 {
  background: linear-gradient(135deg, #8b5cf6 0%, #ec4899 100%);
}

.tint-4 {
  background: linear-gradient(135deg, #0ea5e9 0%, #22d3ee 100%);
}

.card-meta {
  min-width: 0;
}

.card-title {
  color: var(--sp-text);
  font-size: 15.5px;
  font-weight: 600;
  line-height: 1.4;
  overflow-wrap: anywhere;
}

.card-desc {
  display: -webkit-box;
  margin-top: 4px;
  overflow: hidden;
  color: var(--sp-muted);
  font-size: 13px;
  line-height: 1.55;
  overflow-wrap: anywhere;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
}
</style>
