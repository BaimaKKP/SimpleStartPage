<script setup>
import { THEMES } from '../utils/theme.js'

defineProps({
  modelValue: { type: String, default: 'light' }
})

const emit = defineEmits(['update:modelValue'])
</script>

<template>
  <div class="theme-grid" role="radiogroup" aria-label="页面主题">
    <button
      v-for="theme in THEMES"
      :key="theme.id"
      type="button"
      class="theme-option"
      :class="{ 'is-active': modelValue === theme.id }"
      role="radio"
      :aria-checked="modelValue === theme.id"
      @click="emit('update:modelValue', theme.id)"
    >
      <div class="theme-preview" :style="{ background: theme.preview }">
        <span class="preview-card preview-card-1"></span>
        <span class="preview-card preview-card-2"></span>
      </div>
      <div class="theme-info">
        <div class="theme-title-row">
          <span class="theme-title">{{ theme.label }}</span>
          <el-icon v-if="modelValue === theme.id" class="theme-check">
            <CircleCheckFilled />
          </el-icon>
        </div>
        <p class="theme-desc">{{ theme.description }}</p>
        <div class="theme-swatches" aria-hidden="true">
          <span
            v-for="color in theme.swatches"
            :key="color"
            class="swatch"
            :style="{ background: color }"
          ></span>
        </div>
      </div>
    </button>
  </div>
</template>

<style scoped>
.theme-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(168px, 1fr));
  gap: 12px;
  max-width: 760px;
}

.theme-option {
  padding: 10px;
  border: 1px solid #e5e9f2;
  border-radius: 14px;
  background: #fff;
  color: inherit;
  text-align: left;
  cursor: pointer;
  transition:
    border-color 0.2s ease,
    box-shadow 0.2s ease,
    transform 0.2s ease;
}

.theme-option:hover {
  border-color: #c9d6f8;
  transform: translateY(-1px);
}

.theme-option:focus-visible {
  outline: 2px solid #4f7cff;
  outline-offset: 2px;
}

.theme-option.is-active {
  border-color: #4f7cff;
  box-shadow: 0 0 0 3px rgba(79, 124, 255, 0.12);
}

.theme-preview {
  position: relative;
  height: 76px;
  overflow: hidden;
  border-radius: 9px;
}

.preview-card {
  position: absolute;
  display: block;
  width: 38%;
  height: 22px;
  border-radius: 5px;
  background: rgba(255, 255, 255, 0.82);
  box-shadow: 0 4px 10px -6px rgba(15, 23, 42, 0.35);
}

.preview-card-1 {
  top: 30px;
  left: 10%;
}

.preview-card-2 {
  top: 30px;
  right: 10%;
}

.theme-info {
  padding: 10px 2px 2px;
}

.theme-title-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.theme-title {
  color: #1f2d3d;
  font-size: 14px;
  font-weight: 600;
}

.theme-check {
  color: #4f7cff;
  font-size: 16px;
}

.theme-desc {
  margin-top: 2px;
  color: #8b95a7;
  font-size: 12px;
  line-height: 1.5;
}

.theme-swatches {
  display: flex;
  gap: 5px;
  margin-top: 8px;
}

.swatch {
  width: 14px;
  height: 14px;
  border: 1px solid rgba(15, 23, 42, 0.1);
  border-radius: 999px;
}
</style>
