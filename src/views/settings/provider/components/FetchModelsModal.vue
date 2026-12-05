<!--
 * @file FetchModelsModal.vue
 * @description 展示服务商远端模型清单，供用户勾选后合并到本地模型列表。
-->
<template>
  <BModal v-model:open="visible" :width="640" title="获取模型列表">
    <div class="fetch-models">
      <div class="fetch-summary">
        <span>发现 {{ models.length }} 个模型</span>
        <span class="fetch-addable">可添加 {{ addableModels.length }} 个</span>
      </div>

      <div class="fetch-toolbar">
        <AInput v-model:value="searchText" placeholder="搜索模型 ID 或名称" allow-clear class="fetch-search" />
        <BButton type="text" size="small" :disabled="!filteredAddableModels.length" @click="handleSelectAll">
          {{ allSelected ? '取消全选' : '全选' }}
        </BButton>
      </div>

      <div v-if="filteredModels.length" class="fetch-list">
        <div v-for="model in filteredModels" :key="model.id" class="fetch-item" :class="{ 'is-existing': isExisting(model.id) }">
          <ACheckbox :checked="isSelected(model.id)" :disabled="isExisting(model.id)" @update:checked="(checked: boolean) => handleToggle(model.id, checked)">
            <div class="fetch-item-info">
              <span class="fetch-item-id">{{ model.id }}</span>
              <span v-if="model.name !== model.id" class="fetch-item-name">{{ model.name }}</span>
            </div>
          </ACheckbox>
          <ATag v-if="isExisting(model.id)" class="fetch-item-tag">已添加</ATag>
        </div>
      </div>

      <div v-else class="fetch-empty">
        <Icon icon="lucide:box" class="fetch-empty-icon" />
        <p>{{ searchText ? '未找到匹配的模型' : '服务商没有返回任何模型' }}</p>
      </div>
    </div>

    <template #footer>
      <BButton type="secondary" @click="handleCancel">取消</BButton>
      <BButton :disabled="!selectedModels.length" @click="handleConfirm">添加 {{ selectedModels.length }} 个模型</BButton>
    </template>
  </BModal>
</template>

<script setup lang="ts">
import type { AIProviderModel } from 'types/ai';
import { computed, ref, watch } from 'vue';
import { Icon } from '@iconify/vue';
import { uniq } from 'lodash-es';

interface Props {
  /** 远端拉取到的完整模型列表 */
  models: AIProviderModel[];
  /** 本地已存在的模型 ID，用于禁用重复勾选 */
  existingIds: string[];
}

const props = withDefaults(defineProps<Props>(), {
  models: () => [],
  existingIds: () => []
});

const emit = defineEmits<{ confirm: [models: AIProviderModel[]] }>();

const visible = defineModel<boolean>('open', { default: false });

const searchText = ref<string>('');
const selectedIds = ref<string[]>([]);

/** 本地已存在模型 ID 的集合，便于快速判断 */
const existingIdSet = computed<Set<string>>(() => new Set(props.existingIds));

/** 本地尚未添加、可以勾选的模型 */
const addableModels = computed<AIProviderModel[]>(() => props.models.filter((model) => !existingIdSet.value.has(model.id)));

/** 按搜索词过滤后的模型列表 */
const filteredModels = computed<AIProviderModel[]>(() => {
  const search = searchText.value.trim().toLowerCase();
  if (!search) return props.models;

  return props.models.filter((model) => model.id.toLowerCase().includes(search) || model.name.toLowerCase().includes(search));
});

/** 过滤结果中尚未添加的模型，供全选操作使用 */
const filteredAddableModels = computed<AIProviderModel[]>(() => filteredModels.value.filter((model) => !existingIdSet.value.has(model.id)));

/** 本次将要添加的模型，保持远端返回顺序 */
const selectedModels = computed<AIProviderModel[]>(() =>
  props.models.filter((model) => selectedIds.value.includes(model.id) && !existingIdSet.value.has(model.id))
);

/** 当前过滤结果是否已全部勾选 */
const allSelected = computed<boolean>(
  () => filteredAddableModels.value.length > 0 && filteredAddableModels.value.every((model) => selectedIds.value.includes(model.id))
);

/**
 * 判断模型是否已存在于本地列表
 * @param modelId - 模型 ID
 * @returns 是否已添加
 */
function isExisting(modelId: string): boolean {
  return existingIdSet.value.has(modelId);
}

/**
 * 判断模型是否已被勾选
 * @param modelId - 模型 ID
 * @returns 是否勾选
 */
function isSelected(modelId: string): boolean {
  return selectedIds.value.includes(modelId);
}

/**
 * 切换单个模型的勾选状态
 * @param modelId - 模型 ID
 * @param checked - 是否勾选
 */
function handleToggle(modelId: string, checked: boolean): void {
  if (checked) {
    selectedIds.value = uniq([...selectedIds.value, modelId]);

    return;
  }

  selectedIds.value = selectedIds.value.filter((id) => id !== modelId);
}

/**
 * 全选或取消全选当前过滤结果中可添加的模型
 */
function handleSelectAll(): void {
  const visibleIds = filteredAddableModels.value.map((model) => model.id);

  if (allSelected.value) {
    selectedIds.value = selectedIds.value.filter((id) => !visibleIds.includes(id));

    return;
  }

  selectedIds.value = uniq([...selectedIds.value, ...visibleIds]);
}

/**
 * 取消选择并关闭弹窗
 */
function handleCancel(): void {
  visible.value = false;
}

/**
 * 提交勾选的模型，由父组件负责持久化
 */
function handleConfirm(): void {
  if (!selectedModels.value.length) return;

  emit('confirm', selectedModels.value);
}

// 每次打开弹窗时重置搜索词，并默认勾选所有可添加模型
watch(visible, (open: boolean): void => {
  if (!open) return;

  searchText.value = '';
  selectedIds.value = addableModels.value.map((model) => model.id);
});
</script>

<style scoped lang="less">
.fetch-models {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.fetch-summary {
  display: flex;
  gap: 12px;
  align-items: center;
  font-size: 12px;
  color: var(--text-secondary);
}

.fetch-addable {
  color: var(--text-primary);
}

.fetch-toolbar {
  display: flex;
  gap: 8px;
  align-items: center;
}

.fetch-search {
  flex: 1;
  font-family: var(--font-sans);
  border-radius: var(--input-radius);
}

.fetch-list {
  display: flex;
  flex-direction: column;
  gap: 4px;
  max-height: 360px;
  padding: 4px;
  overflow: auto;
  border: var(--surface-border-width) solid var(--border-primary);
  border-radius: var(--surface-radius);
}

.fetch-item {
  display: flex;
  gap: 8px;
  align-items: center;
  justify-content: space-between;
  padding: 6px 8px;
  border-radius: var(--control-radius);

  &:hover {
    background: var(--bg-active);
  }

  &.is-existing {
    opacity: 0.6;
  }
}

.fetch-item-info {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.fetch-item-id {
  overflow: hidden;
  text-overflow: ellipsis;
  font-family: var(--font-mono);
  font-size: 13px;
  color: var(--text-primary);
  white-space: nowrap;
}

.fetch-item-name {
  font-size: 11px;
  color: var(--text-secondary);
}

.fetch-item-tag {
  flex-shrink: 0;
  font-size: 11px;
}

.fetch-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 160px;
  color: var(--text-tertiary);
}

.fetch-empty-icon {
  margin-bottom: 8px;
  font-size: 28px;
  opacity: 0.5;
}
</style>
