/**
 * @file model-catalog.mts
 * @description 从服务商 API 拉取远端模型清单，并归一化为本地模型结构。
 */
import type { AICreateOptions, AIProviderModel, AIProviderType, AIServiceError } from 'types/ai';
import { AI_ERROR_CODE, createAIServiceError } from './errors/codes.mjs';
import { mapCommonError } from './errors/common.mjs';

/** Anthropic 模型列表接口要求的版本头。 */
const ANTHROPIC_VERSION = '2023-06-01';

/** Anthropic 模型列表单页上限，避免默认分页只返回部分模型。 */
const ANTHROPIC_PAGE_SIZE = 1000;

/** 无法归类时的兜底错误消息。 */
const DEFAULT_FAILURE_MESSAGE = '获取模型列表失败';

/** 非对话模型的关键词，拉取结果中需要排除。 */
const NON_CHAT_MODEL_KEYWORDS = ['embed', 'tts', 'whisper', 'transcri', 'speech', 'moderation', 'rerank'];

/**
 * 远端模型清单请求使用的 fetch 签名。
 * @description 允许注入替身以便单测，生产环境默认使用全局 fetch。
 */
export type ModelFetch = (url: string, init: RequestInit) => Promise<Response>;

/**
 * 远端返回的单个模型条目。
 * @description 只声明本模块读取的字段，其余字段忽略。
 */
interface RemoteModelEntry {
  /** 模型标识 */
  id?: unknown;
  /** Anthropic 提供的展示名称 */
  display_name?: unknown;
}

/**
 * 判断值是否为普通对象。
 * @param value - 待判断的值
 * @returns 是否为普通对象
 */
function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/**
 * 拼接模型列表端点地址。
 * @param providerType - 服务商请求格式类型
 * @param baseUrl - 服务商配置的代理地址
 * @returns 完整的模型列表端点地址
 */
function buildEndpoint(providerType: AIProviderType, baseUrl: string): string {
  const normalizedBaseUrl = baseUrl.replace(/\/+$/, '');

  // Anthropic 的模型列表固定在 /v1 下，且需要显式分页参数才能一次取全
  if (providerType === 'anthropic') {
    return `${normalizedBaseUrl}/v1/models?limit=${ANTHROPIC_PAGE_SIZE}`;
  }

  // 其余服务商均兼容 OpenAI 的 /models 端点
  return `${normalizedBaseUrl}/models`;
}

/**
 * 构造模型列表请求头。
 * @param providerType - 服务商请求格式类型
 * @param apiKey - 服务商 API Key
 * @returns 请求头集合
 */
function buildHeaders(providerType: AIProviderType, apiKey: string): Record<string, string> {
  if (providerType === 'anthropic') {
    return { 'x-api-key': apiKey, 'anthropic-version': ANTHROPIC_VERSION, accept: 'application/json' };
  }

  return { authorization: `Bearer ${apiKey}`, accept: 'application/json' };
}

/**
 * 读取响应体 JSON。
 * @param response - fetch 响应
 * @returns 解析后的响应体；解析失败时返回 undefined
 */
async function readJson(response: Response): Promise<unknown> {
  try {
    return await response.json();
  } catch {
    return undefined;
  }
}

/**
 * 从响应体中读取服务商错误说明。
 * @param payload - 响应体
 * @returns 错误说明；无法读取时返回空字符串
 */
function readErrorMessage(payload: unknown): string {
  if (!isRecord(payload) || !isRecord(payload.error)) return '';

  const { message } = payload.error;

  return typeof message === 'string' ? message.trim() : '';
}

/**
 * 构造携带 HTTP 状态码的错误对象，供通用错误映射复用。
 * @param statusCode - HTTP 状态码
 * @param message - 错误说明
 * @param body - 原始响应体
 * @returns 带 statusCode 与 responseBody 的错误对象
 */
function createHttpError(statusCode: number, message: string, body: unknown): Error {
  const error = new Error(message || `${DEFAULT_FAILURE_MESSAGE}（HTTP ${statusCode}）`);

  return Object.assign(error, { statusCode, responseBody: body });
}

/**
 * 将任意异常归一化为 AIServiceError。
 * @param error - 原始异常
 * @returns 标准化的 AI 服务错误
 */
function normalizeFailure(error: unknown): AIServiceError {
  const commonError = mapCommonError(error, DEFAULT_FAILURE_MESSAGE);
  if (commonError) return commonError;

  const message = error instanceof Error && error.message.trim() ? error.message.trim() : DEFAULT_FAILURE_MESSAGE;

  return createAIServiceError(AI_ERROR_CODE.REQUEST_FAILED, message);
}

/**
 * 从响应体中提取模型条目列表。
 * @param payload - 响应体
 * @returns 模型条目列表；结构不符合预期时返回 null
 */
function readEntries(payload: unknown): RemoteModelEntry[] | null {
  if (Array.isArray(payload)) return payload.filter(isRecord);
  if (!isRecord(payload)) return null;

  // 兼容 OpenAI 的 data 字段与部分服务商的 models 字段
  const list = [payload.data, payload.models].find((candidate): candidate is unknown[] => Array.isArray(candidate));

  return list ? list.filter(isRecord) : null;
}

/**
 * 判断模型是否可用于对话。
 * @param id - 模型标识
 * @returns 是否为对话候选模型
 */
function isChatModel(id: string): boolean {
  const normalizedId = id.toLowerCase();

  return !NON_CHAT_MODEL_KEYWORDS.some((keyword) => normalizedId.includes(keyword));
}

/**
 * 将远端条目转换为本地模型结构。
 * @param entry - 远端模型条目
 * @returns 本地模型；条目不合法或为非对话模型时返回 null
 */
function toProviderModel(entry: RemoteModelEntry): AIProviderModel | null {
  const id = typeof entry.id === 'string' ? entry.id.trim() : '';
  if (!id || !isChatModel(id)) return null;

  const displayName = typeof entry.display_name === 'string' ? entry.display_name.trim() : '';

  return { id, name: displayName || id, type: 'chat', isEnabled: true };
}

/**
 * 将远端条目批量转换为本地模型，并按模型 ID 去重。
 * @param entries - 远端模型条目列表
 * @returns 本地模型列表
 */
function toProviderModels(entries: RemoteModelEntry[]): AIProviderModel[] {
  const seenIds = new Set<string>();
  const models: AIProviderModel[] = [];

  for (const entry of entries) {
    const model = toProviderModel(entry);
    if (!model || seenIds.has(model.id)) continue;

    seenIds.add(model.id);
    models.push(model);
  }

  return models;
}

/**
 * 拉取服务商的全部模型。
 * @param options - AI 创建选项，需包含 apiKey 与 baseUrl
 * @param modelFetch - 可注入的 fetch 实现
 * @returns 失败时返回 [AIServiceError]，成功时返回 [undefined, 模型列表]
 */
export async function fetchProviderModels(
  options: AICreateOptions,
  modelFetch: ModelFetch = fetch
): Promise<[AIServiceError] | [undefined, AIProviderModel[]]> {
  const apiKey = options.apiKey?.trim();
  if (!apiKey) {
    return [createAIServiceError(AI_ERROR_CODE.INVALID_REQUEST, '请先填写 API Key')];
  }

  const baseUrl = options.baseUrl?.trim();
  if (!baseUrl) {
    return [createAIServiceError(AI_ERROR_CODE.INVALID_REQUEST, '请先填写 API 代理地址')];
  }

  let response: Response;
  try {
    response = await modelFetch(buildEndpoint(options.providerType, baseUrl), {
      method: 'GET',
      headers: buildHeaders(options.providerType, apiKey)
    });
  } catch (error: unknown) {
    return [normalizeFailure(error)];
  }

  const payload = await readJson(response);

  if (!response.ok) {
    return [normalizeFailure(createHttpError(response.status, readErrorMessage(payload), payload))];
  }

  const entries = readEntries(payload);
  if (!entries) {
    return [createAIServiceError(AI_ERROR_CODE.REQUEST_FAILED, '无法解析服务商返回的模型列表')];
  }

  return [undefined, toProviderModels(entries)];
}
