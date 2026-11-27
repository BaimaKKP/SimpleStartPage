<script setup>
import { reactive, ref, watch } from 'vue'
import { ElMessage } from 'element-plus'
import { api } from '../../api/index.js'
import ImageUploader from '../ImageUploader.vue'
import ThemePicker from '../ThemePicker.vue'

const props = defineProps({
  settings: { type: Object, required: true }
})

const emit = defineEmits(['refresh'])

const formRef = ref()
const saving = ref(false)
const form = reactive({
  siteName: '',
  logoPath: '',
  theme: 'light'
})

const rules = {
  siteName: [
    { required: true, message: '请输入站点名称', trigger: 'blur' },
    { max: 40, message: '最多 40 个字符', trigger: 'blur' }
  ]
}

watch(
  () => props.settings,
  (settings) => {
    form.siteName = settings.siteName || ''
    form.logoPath = settings.logoPath || ''
    form.theme = settings.theme || 'light'
  },
  { immediate: true }
)

async function save() {
  if (!formRef.value) return

  try {
    await formRef.value.validate()
  } catch {
    return
  }

  saving.value = true
  try {
    await api.saveSettings({
      siteName: form.siteName.trim(),
      logoPath: form.logoPath || '',
      theme: form.theme
    })
    ElMessage.success('站点设置已保存')
    emit('refresh')
  } catch (error) {
    ElMessage.error(error.message)
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <div class="settings-tab">
    <section class="settings-section">
      <div class="section-heading">
        <h3>基本信息</h3>
        <p>这些内容会显示在前台的顶部。</p>
      </div>

      <el-form
        ref="formRef"
        :model="form"
        :rules="rules"
        label-position="top"
        class="settings-form"
      >
        <el-form-item label="站点名称" prop="siteName">
          <el-input
            v-model="form.siteName"
            maxlength="40"
            show-word-limit
            placeholder="例如：我的导航页"
          />
        </el-form-item>

        <el-form-item label="Logo">
          <div class="logo-field">
            <ImageUploader v-model="form.logoPath" :size="88" :radius="20" />
            <p class="field-hint">
              支持 PNG / JPG / WebP / GIF，最大 2MB。
              不上传时前台会显示站点名称首字的渐变占位图。
            </p>
          </div>
        </el-form-item>
      </el-form>
    </section>

    <el-divider class="section-divider" />

    <section class="settings-section">
      <div class="section-heading">
        <h3>页面主题</h3>
        <p>主题仅影响前台展示页面，保存后对所有访客生效。</p>
      </div>
      <ThemePicker v-model="form.theme" />
    </section>

    <div class="save-bar">
      <el-button type="primary" :loading="saving" @click="save">
        保存设置
      </el-button>
    </div>
  </div>
</template>

<style scoped>
.settings-tab {
  max-width: 820px;
}

.settings-section {
  padding: 4px 0;
}

.section-heading {
  margin-bottom: 18px;
}

.section-heading h3 {
  color: #1f2d3d;
  font-size: 15px;
  font-weight: 600;
}

.section-heading p {
  margin-top: 4px;
  color: #8b95a7;
  font-size: 12px;
  line-height: 1.6;
}

.settings-form {
  max-width: 520px;
}

.logo-field {
  display: flex;
  align-items: flex-start;
  gap: 18px;
}

.section-divider {
  margin: 26px 0;
  --el-border-color: #eef1f6;
}
</style>
