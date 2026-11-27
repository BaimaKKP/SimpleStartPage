<script setup>
import { nextTick, reactive, ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { api } from '../../api/index.js'

const props = defineProps({
  groups: { type: Array, required: true }
})

const emit = defineEmits(['refresh'])

const dialogVisible = ref(false)
const editingGroup = ref(null)
const formRef = ref()
const saving = ref(false)
const sorting = ref(false)

const form = reactive({ title: '' })

const rules = {
  title: [
    { required: true, message: '请输入分组名称', trigger: 'blur' },
    { max: 30, message: '最多 30 个字符', trigger: 'blur' }
  ]
}

function openCreate() {
  editingGroup.value = null
  form.title = ''
  dialogVisible.value = true
  nextTick(() => formRef.value?.clearValidate())
}

function openEdit(group) {
  editingGroup.value = group
  form.title = group.title
  dialogVisible.value = true
  nextTick(() => formRef.value?.clearValidate())
}

async function submit() {
  if (!formRef.value) return

  try {
    await formRef.value.validate()
  } catch {
    return
  }

  saving.value = true
  try {
    const title = form.title.trim()
    if (editingGroup.value) {
      await api.updateGroup(editingGroup.value.id, title)
      ElMessage.success('分组已更新')
    } else {
      await api.createGroup(title)
      ElMessage.success('分组已创建')
    }
    dialogVisible.value = false
    emit('refresh')
  } catch (error) {
    ElMessage.error(error.message)
  } finally {
    saving.value = false
  }
}

async function removeGroup(group) {
  try {
    await ElMessageBox.confirm(
      `删除分组「${group.title}」会同时删除其中的 ${group.cards.length} 张卡片，该操作不可撤销。`,
      '删除分组',
      {
        type: 'warning',
        confirmButtonText: '删除',
        cancelButtonText: '取消',
        confirmButtonClass: 'el-button--danger'
      }
    )
  } catch {
    return
  }

  try {
    await api.deleteGroup(group.id)
    ElMessage.success('分组已删除')
    emit('refresh')
  } catch (error) {
    ElMessage.error(error.message)
  }
}

async function move(index, direction) {
  const targetIndex = index + direction
  if (targetIndex < 0 || targetIndex >= props.groups.length) return

  const ids = props.groups.map((group) => group.id)
  ;[ids[index], ids[targetIndex]] = [ids[targetIndex], ids[index]]

  sorting.value = true
  try {
    await api.reorderGroups(ids)
    emit('refresh')
  } catch (error) {
    ElMessage.error(error.message)
  } finally {
    sorting.value = false
  }
}
</script>

<template>
  <div class="groups-tab">
    <div class="panel-toolbar">
      <div class="toolbar-title">
        <span>全部分组</span>
        <span class="count-badge">{{ groups.length }}</span>
      </div>
      <el-button type="primary" @click="openCreate">
        <el-icon><Plus /></el-icon>
        新增分组
      </el-button>
    </div>

    <el-table :data="groups" row-key="id" empty-text="还没有分组，点击右上角新增">
      <el-table-column label="排序" width="104">
        <template #default="{ $index }">
          <div class="sort-buttons">
            <el-button
              text
              size="small"
              :disabled="sorting || $index === 0"
              aria-label="上移"
              @click="move($index, -1)"
            >
              <el-icon><ArrowUp /></el-icon>
            </el-button>
            <el-button
              text
              size="small"
              :disabled="sorting || $index === groups.length - 1"
              aria-label="下移"
              @click="move($index, 1)"
            >
              <el-icon><ArrowDown /></el-icon>
            </el-button>
          </div>
        </template>
      </el-table-column>

      <el-table-column prop="title" label="分组标题" min-width="220" />

      <el-table-column label="卡片数" width="100">
        <template #default="{ row }">
          <el-tag size="small" effect="plain" round>
            {{ row.cards.length }}
          </el-tag>
        </template>
      </el-table-column>

      <el-table-column label="操作" width="140" align="right">
        <template #default="{ row }">
          <div class="inline-actions">
            <el-button link type="primary" @click="openEdit(row)">编辑</el-button>
            <el-button link type="danger" @click="removeGroup(row)">删除</el-button>
          </div>
        </template>
      </el-table-column>
    </el-table>

    <el-dialog
      v-model="dialogVisible"
      :title="editingGroup ? '编辑分组' : '新增分组'"
      width="420px"
      class="compact-dialog"
      :close-on-click-modal="!saving"
    >
      <el-form
        ref="formRef"
        :model="form"
        :rules="rules"
        label-position="top"
        @submit.prevent="submit"
      >
        <el-form-item label="分组标题" prop="title">
          <el-input
            v-model="form.title"
            maxlength="30"
            show-word-limit
            placeholder="例如：常用推荐"
            @keyup.enter="submit"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button :disabled="saving" @click="dialogVisible = false">
          取消
        </el-button>
        <el-button type="primary" :loading="saving" @click="submit">
          保存
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.sort-buttons {
  display: flex;
  align-items: center;
  gap: 0;
}

.sort-buttons :deep(.el-button + .el-button) {
  margin-left: 2px;
}
</style>
