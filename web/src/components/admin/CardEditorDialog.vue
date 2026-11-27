<script setup>
import { computed, nextTick, reactive, ref, watch } from 'vue'
import { ElMessage } from 'element-plus'
import { api } from '../../api/index.js'
import ImageUploader from '../ImageUploader.vue'

const props = defineProps({
  card: { type: Object, default: null },
  groups: { type: Array, required: true },
  defaultGroupId: { type: Number, default: null }
})

const emit = defineEmits(['saved'])
const visible = defineModel({ type: Boolean, default: false })

const formRef = ref()
const saving = ref(false)
const form = reactive({
  groupId: null,
  title: '',
  description: '',
  url: '',
  iconPath: ''
})

const isEdit = computed(() => Boolean(props.card))

function validateUrl(rule, value, callback) {
  if (!value) return callback()
  try {
    const url = new URL(value)
    if (url.protocol === 'http:' || url.protocol === 'https:') {
      return callback()
    }
  } catch {
    // fall through
  }
  callback(new Error('请输入 http:// 或 https:// 开头的链接'))
}

const rules = {
  groupId: [{ required: true, message: '请选择分组', trigger: 'change' }],
  title: [
    { required: true, message: '请输入卡片标题', trigger: 'blur' },
    { max: 40, message: '最多 40 个字符', trigger: 'blur' }
  ],
  description: [{ max: 120, message: '最多 120 个字符', trigger: 'blur' }],
  url: [
    { required: true, message: '请输入链接', trigger: 'blur' },
    { validator: validateUrl, trigger: 'blur' }
  ]
}

function resetForm() {
  form.groupId =
    props.card?.groupId ?? props.defaultGroupId ?? props.groups[0]?.id ?? null
  form.title = props.card?.title || ''
  form.description = props.card?.description || ''
  form.url = props.card?.url || ''
  form.iconPath = props.card?.iconPath || ''
  nextTick(() => formRef.value?.clearValidate())
}

watch(
  [visible, () => props.card],
  ([open]) => {
    if (open) resetForm()
  }
)

async function submit() {
  if (!formRef.value) return

  try {
    await formRef.value.validate()
  } catch {
    return
  }

  saving.value = true
  const payload = {
    groupId: form.groupId,
    title: form.title.trim(),
    description: form.description.trim(),
    url: form.url.trim(),
    iconPath: form.iconPath || null
  }

  try {
    if (props.card) {
      await api.updateCard(props.card.id, payload)
      ElMessage.success('卡片已更新')
    } else {
      await api.createCard(payload)
      ElMessage.success('卡片已创建')
    }
    visible.value = false
    emit('saved')
  } catch (error) {
    ElMessage.error(error.message)
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <el-dialog
    v-model="visible"
    :title="isEdit ? '编辑卡片' : '新增卡片'"
    width="560px"
    :close-on-click-modal="!saving"
    :close-on-press-escape="!saving"
  >
    <el-form
      ref="formRef"
      :model="form"
      :rules="rules"
      label-position="top"
      @submit.prevent="submit"
    >
      <el-form-item label="所属分组" prop="groupId">
        <el-select
          v-model="form.groupId"
          placeholder="请选择分组"
          style="width: 100%"
        >
          <el-option
            v-for="group in groups"
            :key="group.id"
            :label="group.title"
            :value="group.id"
          />
        </el-select>
      </el-form-item>

      <el-form-item label="标题" prop="title">
        <el-input
          v-model="form.title"
          maxlength="40"
          show-word-limit
          placeholder="例如：GitHub"
        />
      </el-form-item>

      <el-form-item label="说明" prop="description">
        <el-input
          v-model="form.description"
          type="textarea"
          :rows="2"
          maxlength="120"
          show-word-limit
          placeholder="一句话介绍这个网站"
        />
      </el-form-item>

      <el-form-item label="链接" prop="url">
        <el-input v-model="form.url" placeholder="https://example.com" />
      </el-form-item>

      <el-form-item label="图标">
        <div class="icon-field">
          <ImageUploader v-model="form.iconPath" :size="72" :radius="16" />
          <p class="field-hint">
            支持 PNG / JPG / WebP / GIF，最大 2MB。
            不设置图标时，前台会显示卡片标题首字的彩色占位图。
          </p>
        </div>
      </el-form-item>
    </el-form>

    <template #footer>
      <el-button :disabled="saving" @click="visible = false">取消</el-button>
      <el-button type="primary" :loading="saving" @click="submit">
        保存
      </el-button>
    </template>
  </el-dialog>
</template>

<style scoped>
.icon-field {
  display: flex;
  align-items: flex-start;
  gap: 18px;
}
</style>
