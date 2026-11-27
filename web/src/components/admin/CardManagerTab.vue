<script setup>
import { computed, ref, watch } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { api } from '../../api/index.js'
import SiteLogo from '../SiteLogo.vue'
import CardEditorDialog from './CardEditorDialog.vue'

const props = defineProps({
  groups: { type: Array, required: true }
})

const emit = defineEmits(['refresh', 'go-groups'])

const selectedGroupId = ref(null)
const dialogVisible = ref(false)
const editingCard = ref(null)
const sorting = ref(false)

watch(
  () => props.groups,
  (groups) => {
    if (!groups.length) {
      selectedGroupId.value = null
      return
    }
    if (!groups.some((group) => group.id === selectedGroupId.value)) {
      selectedGroupId.value = groups[0].id
    }
  },
  { immediate: true }
)

const currentGroup = computed(
  () => props.groups.find((group) => group.id === selectedGroupId.value) || null
)

const cards = computed(() => currentGroup.value?.cards || [])

function openCreate() {
  editingCard.value = null
  dialogVisible.value = true
}

function openEdit(card) {
  editingCard.value = card
  dialogVisible.value = true
}

async function removeCard(card) {
  try {
    await ElMessageBox.confirm(
      `确定删除卡片「${card.title}」吗？该操作不可撤销。`,
      '删除卡片',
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
    await api.deleteCard(card.id)
    ElMessage.success('卡片已删除')
    emit('refresh')
  } catch (error) {
    ElMessage.error(error.message)
  }
}

async function move(index, direction) {
  const targetIndex = index + direction
  if (targetIndex < 0 || targetIndex >= cards.value.length) return

  const ids = cards.value.map((card) => card.id)
  ;[ids[index], ids[targetIndex]] = [ids[targetIndex], ids[index]]

  sorting.value = true
  try {
    await api.reorderCards(currentGroup.value.id, ids)
    emit('refresh')
  } catch (error) {
    ElMessage.error(error.message)
  } finally {
    sorting.value = false
  }
}
</script>

<template>
  <div class="cards-tab">
    <div v-if="!groups.length" class="empty-block">
      <el-empty description="请先创建一个分组，再添加网站卡片">
        <el-button type="primary" @click="emit('go-groups')">
          去创建分组
        </el-button>
      </el-empty>
    </div>

    <template v-else>
      <div class="panel-toolbar">
        <div class="toolbar-left">
          <el-select
            v-model="selectedGroupId"
            placeholder="选择分组"
            class="group-select"
          >
            <el-option
              v-for="group in groups"
              :key="group.id"
              :label="`${group.title}（${group.cards.length}）`"
              :value="group.id"
            />
          </el-select>
        </div>
        <el-button type="primary" :disabled="!currentGroup" @click="openCreate">
          <el-icon><Plus /></el-icon>
          新增卡片
        </el-button>
      </div>

      <el-table
        :data="cards"
        row-key="id"
        empty-text="该分组还没有卡片，点击右上角新增"
      >
        <el-table-column label="图标" width="72">
          <template #default="{ row }">
            <SiteLogo
              :src="row.iconPath"
              :name="row.title"
              :size="32"
              :radius="8"
            />
          </template>
        </el-table-column>

        <el-table-column prop="title" label="标题" min-width="150" />

        <el-table-column
          prop="description"
          label="说明"
          min-width="200"
          show-overflow-tooltip
        >
          <template #default="{ row }">
            <span class="muted-text">{{ row.description || '—' }}</span>
          </template>
        </el-table-column>

        <el-table-column label="链接" min-width="220">
          <template #default="{ row }">
            <a
              class="table-url"
              :href="row.url"
              target="_blank"
              rel="noopener noreferrer"
            >
              {{ row.url }}
            </a>
          </template>
        </el-table-column>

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
                :disabled="sorting || $index === cards.length - 1"
                aria-label="下移"
                @click="move($index, 1)"
              >
                <el-icon><ArrowDown /></el-icon>
              </el-button>
            </div>
          </template>
        </el-table-column>

        <el-table-column label="操作" width="140" align="right">
          <template #default="{ row }">
            <div class="inline-actions">
              <el-button link type="primary" @click="openEdit(row)">
                编辑
              </el-button>
              <el-button link type="danger" @click="removeCard(row)">
                删除
              </el-button>
            </div>
          </template>
        </el-table-column>
      </el-table>
    </template>

    <CardEditorDialog
      v-model="dialogVisible"
      :card="editingCard"
      :groups="groups"
      :default-group-id="selectedGroupId"
      @saved="emit('refresh')"
    />
  </div>
</template>

<style scoped>
.toolbar-left {
  display: flex;
  align-items: center;
  gap: 10px;
}

.group-select {
  width: 220px;
}

.muted-text {
  color: #8b95a7;
}

.sort-buttons {
  display: flex;
  align-items: center;
  gap: 0;
}

.sort-buttons :deep(.el-button + .el-button) {
  margin-left: 2px;
}

@media (max-width: 640px) {
  .group-select {
    width: 100%;
  }

  .toolbar-left {
    width: 100%;
  }
}
</style>
