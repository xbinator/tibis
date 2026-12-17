<template>
  <div class="model-section">
    <div class="section-header">
      <div><h3 class="section-title">模型列表</h3></div>
      <div class="section-actions">
        <AInput v-model:value="searchText" placeholder="搜索模型" class="search-input" />
        <BButton :loading="fetchingModels" icon="lucide:download" @click="handleFetchModels"> 获取模型列表 </BButton>
        <BButton @click="handleCreateModel"> 创建 AI 模型 </BButton>
      </div>
    </div>

    <div class="model-categories">
      <ASegmented v-model:value="activeCategory" :options="categoryOptions" class="w-full" />
    </div>

    <div class="model-grid">
      <div v-for="model in filteredModels" :key="model.id" class="model-item">
        <div class="model-image">
          <BModelIcon :provider="providerId" :model="model.id" :size="40" />
        </div>
        <div class="model-info">
          <h4 class="model-name">{{ model.name }}</h4>
          <p class="model-id">{{ model.id }}</p>
        </div>
        <div class="model-actions">
          <BButton type="text" size="small" square icon="lucide:edit" @click="handleEditModel(model)" />
          <BButton type="text" size="small" square danger icon="lucide:trash-2" @click="handleDeleteModel(model.id)" />
          <ASwitch :checked="model.isEnabled" size="small" @change="(checked) => handleToggleModel(model.id, checked as boolean)" />
        </div>
      </div>
    </div>

    <div v-if="filteredModels.length === 0" class="empty-models">
      <Icon icon="lucide:box" class="empty-icon" />
      <p>未找到模型</p>
    </div>
  </div>

  <ModelModal v-model:open="modalVisible" :model="currentModel" :provider-id="providerId" :models="models" @success="handleModelSuccess" />

  <FetchModelsModal v-model:open="fetchModalVisible" :models="remoteModels" :existing-ids="existingModelIds" @confirm="handleFetchConfirm" />
</template>

<script setup lang="ts">
import type { AICreateOptions, AIProvider, AIProviderModel } from 'types/ai';
import { ref, computed } from 'vue';
import { Icon } from '@iconify/vue';
import { message } from 'ant-design-vue';
import BButton from '@/components/BButton/index.vue';
import BModelIcon from '@/components/BModel/Icon.vue';
import { getElectronAPI, hasElectronAPI } from '@/shared/platform/electron-api';
import { useProviderStore } from '@/stores/ai/provider';
import { asyncTo } from '@/utils/asyncTo';
import { Modal } from '@/utils/modal';
import FetchModelsModal from './FetchModelsModal.vue';
import ModelModal from './ModelModal.vue';

interface Category {
  key: string;
  label: string;
}

interface Props {
  // 模型平台 ID
  providerId: string;
  // 当前模型平台配置，用于拉取远端模型清单
  provider: AIProvider | null;
  // 模型平台模型列表
  models: AIProviderModel[];
  // 模型分类
  categories?: Category[];
}

const props = withDefaults(defineProps<Props>(), {
  provider: null,
  categories: () => [
    { key: 'all', label: '全 部' },
    { key: 'chat', label: '对 话' },
    { key: 'image', label: '图 片' },
    { key: 'video', label: '视 频' }
  ]
});

const emit = defineEmits<{
  (e: 'refresh'): void;
  (e: 'modelCreated', model: AIProviderModel): void;
  (e: 'modelUpdated', model: AIProviderModel): void;
}>();

const searchText = ref('');
const activeCategory = ref('all');
const modalVisible = ref(false);
const currentModel = ref<AIProviderModel | null>(null);
const fetchModalVisible = ref(false);
const fetchingModels = ref(false);
const remoteModels = ref<AIProviderModel[]>([]);
const providerStore = useProviderStore();

const categoryOptions = computed(() => props.categories.map((category) => ({ label: category.label, value: category.key })));

/** 本地已存在的模型 ID，用于在拉取弹窗中禁用重复勾选 */
const existingModelIds = computed<string[]>(() => props.models.map((model) => model.id));

const filteredModels = computed(() => {
  let result = props.models;

  if (activeCategory.value !== 'all') {
    result = result.filter((model) => model.type === activeCategory.value);
  }

  if (searchText.value) {
    const search = searchText.value.toLowerCase();
    result = result.filter((model) => model.name.toLowerCase().includes(search) || model.id.toLowerCase().includes(search));
  }

  return result;
});

function handleCreateModel(): void {
  currentModel.value = null;
  modalVisible.value = true;
}

function handleEditModel(model: AIProviderModel): void {
  currentModel.value = model;

  modalVisible.value = true;
}

function handleModelSuccess(): void {
  emit('refresh');
}

/**
 * 拉取当前服务商的全部远端模型，成功后打开勾选弹窗
 * @description 需要服务商已配置 API Key 与代理地址，否则直接提示
 */
async function handleFetchModels(): Promise<void> {
  if (!props.provider) {
    message.error('模型平台信息不存在');

    return;
  }

  if (!hasElectronAPI()) {
    message.error('当前环境不支持获取模型列表');

    return;
  }

  if (!props.provider.apiKey?.trim()) {
    message.error('请先填写 API Key');

    return;
  }

  if (!props.provider.baseUrl?.trim()) {
    message.error('请先填写 API 代理地址');

    return;
  }

  const createOptions: AICreateOptions = {
    providerType: props.provider.type,
    providerId: props.provider.id,
    providerName: props.provider.name,
    apiKey: props.provider.apiKey,
    baseUrl: props.provider.baseUrl
  };

  fetchingModels.value = true;
  const [requestError, result] = await asyncTo(getElectronAPI().aiListModels(createOptions));
  fetchingModels.value = false;

  if (requestError) {
    message.error(requestError.message || '获取模型列表失败');

    return;
  }

  // 主进程用错误优先元组返回结果，需要先解包再判断失败
  const [serviceError, models] = result;

  if (serviceError) {
    message.error(serviceError.message);

    return;
  }

  if (!models?.length) {
    message.warning('服务商没有返回任何模型');

    return;
  }

  remoteModels.value = models;
  fetchModalVisible.value = true;
}

/**
 * 将弹窗中勾选的模型合并保存到当前服务商
 * @param models - 需要添加的模型列表
 */
async function handleFetchConfirm(models: AIProviderModel[]): Promise<void> {
  const existingIds = new Set(props.models.map((model) => model.id));
  const nextModels = [...props.models, ...models.filter((model) => !existingIds.has(model.id))];
  const savedProvider = await providerStore.saveProviderModels(props.providerId, nextModels);

  if (!savedProvider) {
    message.error('添加模型失败');

    return;
  }

  fetchModalVisible.value = false;
  message.success(`已添加 ${models.length} 个模型`);
  emit('refresh');
}

async function handleToggleModel(modelId: string, enabled: boolean): Promise<void> {
  const nextModels = props.models.map((item) => (item.id === modelId ? { ...item, isEnabled: enabled } : item));
  const savedProvider = await providerStore.saveProviderModels(props.providerId, nextModels);

  if (!savedProvider) {
    message.error(enabled ? '启用模型失败' : '禁用模型失败');

    return;
  }

  message.success(enabled ? '已启用模型' : '已禁用模型');
  emit('refresh');
}

async function handleDeleteModel(modelId: string): Promise<void> {
  const [cancelled] = await Modal.delete(`确定要删除模型 "${modelId}" 吗？`);
  if (cancelled) return;

  const nextModels = props.models.filter((item) => item.id !== modelId);
  const savedProvider = await providerStore.saveProviderModels(props.providerId, nextModels);

  if (!savedProvider) {
    message.error('删除模型失败');
    return;
  }

  message.success('已删除模型');
  emit('refresh');
}
</script>

<style scoped lang="less">
.model-section {
  padding: 20px;
  container-name: model-section;
  container-type: inline-size;
  background: var(--bg-secondary);
  border-radius: var(--surface-radius);
}

.section-header {
  display: flex;
  gap: 12px;
  align-items: center;
  justify-content: space-between;
}

.section-title {
  margin: 0;
  font-size: 16px;
  font-weight: 500;
  color: var(--text-primary);
}

@container model-section (max-width: 400px) {
  .section-title {
    display: none;
  }
}

.section-actions {
  display: flex;
  gap: 12px;
  align-items: center;
}

.search-input {
  width: 200px;
  font-family: var(--font-sans);
  border-radius: var(--input-radius);
}

.search-input :deep(.ant-input) {
  font-family: var(--font-sans);
}

.search-input :deep(.ant-input::placeholder) {
  color: var(--input-placeholder-color);
  opacity: 1;
}

.model-categories {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin: 16px 0;
}

.category-btn {
  flex-shrink: 0;
}

.model-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, 1fr);
  gap: 12px;
  margin-top: 16px;
}

.model-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 16px;
  background: var(--bg-primary);
  border: var(--surface-border-width) solid var(--border-primary);
  border-radius: var(--surface-radius);
  transition: background var(--motion-duration-fast) var(--motion-easing-standard), border-color var(--motion-duration-fast) var(--motion-easing-standard);

  &:hover {
    background: var(--bg-active);

    .model-actions .b-button {
      opacity: 1;
    }
  }

  .model-image {
    width: 40px;
    height: 40px;
    margin-right: 12px;
    overflow: hidden;
    border-radius: var(--control-radius);

    img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
  }

  .model-actions {
    display: flex;
    gap: 8px;
    align-items: center;

    .b-button {
      opacity: 0;
      transition: opacity var(--motion-duration-fast) var(--motion-easing-standard);
    }
  }
}

.model-info {
  flex: 1;
  min-width: 0;
}

.model-name {
  margin: 0 0 2px;
  overflow: hidden;
  text-overflow: ellipsis;
  font-size: 14px;
  font-weight: 500;
  color: var(--text-primary);
  white-space: nowrap;
  user-select: text;
}

.model-id {
  display: inline-block;
  max-width: fit-content;
  padding: 2px 6px;
  margin: 0 0 6px;
  overflow: hidden;
  text-overflow: ellipsis;
  font-family: var(--font-mono);
  font-size: 11px;
  color: var(--text-secondary);
  white-space: nowrap;
  user-select: text;
  background: var(--bg-secondary);
  border-radius: var(--control-radius);
}

.model-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.model-tag {
  padding: 2px 6px;
  font-size: 10px;
  color: var(--text-secondary);
  background: var(--bg-secondary);
  border: var(--control-border-width) solid var(--border-primary);
  border-radius: var(--control-radius);
}

.empty-models {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 200px;
  color: var(--text-tertiary);
}

.empty-icon {
  margin-bottom: 8px;
  font-size: 32px;
  opacity: 0.5;
}
</style>
