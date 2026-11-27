<script setup>
import { computed, ref, watch } from 'vue'

const props = defineProps({
  src: { type: String, default: '' },
  name: { type: String, default: '' },
  size: { type: Number, default: 40 },
  radius: { type: Number, default: 12 }
})

const failed = ref(false)

watch(
  () => props.src,
  () => {
    failed.value = false
  }
)

const initial = computed(() => {
  const text = (props.name || '').trim()
  return text ? text.charAt(0).toUpperCase() : 'S'
})

const showImage = computed(() => Boolean(props.src) && !failed.value)
</script>

<template>
  <div
    class="site-logo"
    :class="{ 'has-image': showImage }"
    :style="{
      width: `${size}px`,
      height: `${size}px`,
      borderRadius: `${radius}px`,
      fontSize: `${Math.round(size * 0.4)}px`
    }"
  >
    <img
      v-if="showImage"
      :src="src"
      alt=""
      loading="lazy"
      @error="failed = true"
    />
    <span v-else aria-hidden="true">{{ initial }}</span>
  </div>
</template>

<style scoped>
.site-logo {
  display: inline-flex;
  flex: none;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  background: linear-gradient(135deg, #5b8cff 0%, #9b6bff 100%);
  color: #fff;
  font-weight: 700;
  line-height: 1;
  letter-spacing: 0.02em;
  user-select: none;
  box-shadow: 0 12px 26px -16px rgba(79, 124, 255, 0.7);
}

.site-logo.has-image {
  background: #fff;
  box-shadow: 0 10px 24px -18px rgba(16, 24, 40, 0.45);
}

.site-logo img {
  width: 100%;
  height: 100%;
  padding: 8%;
  object-fit: contain;
  background: #fff;
}
</style>
