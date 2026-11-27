<script setup>
import { ref } from 'vue'
import { ElMessage } from 'element-plus'
import { api } from '../api/index.js'

const props = defineProps({
  modelValue: { type: String, default: '' },
  size: { type: Number, default: 88 },
  radius: { type: Number, default: 20 },
  disabled: { type: Boolean, default: false }
})

const emit = defineEmits(['update:modelValue'])

const uploading = ref(false)
const ALLOWED_TYPES = ['image/png', 'image/jpeg', 'image/webp', 'image/gif']
const MAX_SIZE = 2 * 1024 * 1024

function beforeUpload(file) {
  if (!ALLOWED_TYPES.includes(file.type)) {
    ElMessage.error('仅支持 PNG、JPG、WebP、GIF 图片')
    return false
  }
  if (file.size > MAX_SIZE) {
    ElMessage.error('图片不能超过 2MB')
    return false
  }
  return true
}

async function handleRequest(options) {
  uploading.value = true
  try {
    const result = await api.uploadImage(options.file)
    emit('update:modelValue', result.path)
    options.onSuccess(result)
    ElMessage.success('图片上传成功，请记得保存')
  } catch (error) {
    options.onError(error)
    ElMessage.error(error.message)
  } finally {
    uploading.value = false
  }
}

function clear() {
  emit('update:modelValue', '')
}
</script>

<template>
  <div class="image-uploader" :class="{ 'is-disabled': disabled }">
    <el-upload
      class="image-uploader-trigger"
      :show-file-list="false"
      :before-upload="beforeUpload"
      :http-request="handleRequest"
      :disabled="disabled || uploading"
      accept="image/png,image/jpeg,image/webp,image/gif"
    >
      <div
        class="upload-tile"
        :class="{ 'has-image': Boolean(modelValue), 'is-uploading': uploading }"
        :style="{
          width: `${size}px`,
          height: `${size}px`,
          borderRadius: `${radius}px`
        }"
      >
        <img v-if="modelValue" :src="modelValue" alt="" />
        <div v-else class="upload-empty">
          <el-icon :size="22"><Plus /></el-icon>
          <span>上传图片</span>
        </div>
        <div v-if="!disabled && !uploading" class="upload-mask">
          {{ modelValue ? '更换图片' : '选择图片' }}
        </div>
        <div v-if="uploading" class="upload-loading">
          <el-icon class="is-loading" :size="22"><Loading /></el-icon>
        </div>
      </div>
    </el-upload>
    <el-button
      v-if="modelValue && !disabled"
      class="remove-button"
      link
      type="danger"
      size="small"
      @click="clear"
    >
      移除图片
    </el-button>
  </div>
</template>

<style scoped>
.image-uploader {
  display: inline-flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 6px;
}

.upload-tile {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  border: 1px dashed #d5dbe6;
  background: #f7f9fc;
  color: #8b95a7;
  cursor: pointer;
  transition:
    border-color 0.2s ease,
    box-shadow 0.2s ease;
}

.upload-tile:hover {
  border-color: #4f7cff;
  box-shadow: 0 0 0 3px rgba(79, 124, 255, 0.08);
}

.upload-tile.has-image {
  border-style: solid;
  border-color: #e4e8f0;
  background: #fff;
  cursor: default;
}

.upload-tile.has-image:hover {
  border-color: #c9d6f8;
}

.upload-tile img {
  width: 100%;
  height: 100%;
  padding: 10%;
  object-fit: contain;
  background: #fff;
}

.upload-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  font-size: 12px;
}

.upload-mask {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(15, 23, 42, 0.55);
  color: #fff;
  font-size: 12px;
  opacity: 0;
  transition: opacity 0.2s ease;
}

.upload-tile:hover .upload-mask {
  opacity: 1;
}

.upload-tile.has-image .upload-mask {
  cursor: pointer;
}

.upload-loading {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(255, 255, 255, 0.75);
  color: #4f7cff;
}

.remove-button {
  padding-left: 0;
}

.image-uploader.is-disabled .upload-tile {
  cursor: not-allowed;
  opacity: 0.7;
}
</style>
