/**
 * @file model-catalog.test.ts
 * @description 服务商远端模型清单拉取、归一化与错误映射测试。
 */
import type { AICreateOptions } from 'types/ai';
import { describe, expect, it } from 'vitest';

// 被测模块通过 .mjs 说明符导入，与主进程其它模块的写法保持一致
import { fetchProviderModels } from '../../../../../electron/main/modules/ai/model-catalog.mjs';

/** 远端模型清单请求使用的 fetch 签名。 */
type ModelFetch = (url: string, init: RequestInit) => Promise<Response>;

/**
 * 构造 JSON 响应。
 * @param body - 响应体
 * @param status - HTTP 状态码
 * @returns fetch 响应对象
 */
function createJsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });
}

/**
 * 构造测试用创建选项。
 * @param overrides - 需要覆盖的字段
 * @returns AI 创建选项
 */
function createOptions(overrides: Partial<AICreateOptions> = {}): AICreateOptions {
  return {
    providerType: 'openai',
    providerId: 'openai',
    providerName: 'OpenAI',
    apiKey: 'sk-test',
    baseUrl: 'https://api.example.com/v1',
    ...overrides
  };
}

/**
 * 构造记录请求并返回固定响应的 fetch 替身。
 * @param response - 需要返回的响应
 * @returns fetch 替身与请求记录
 */
function createFetchSpy(response: Response): { fetchImpl: ModelFetch; calls: Array<{ url: string; init: RequestInit }> } {
  const calls: Array<{ url: string; init: RequestInit }> = [];
  const fetchImpl: ModelFetch = async (url, init) => {
    calls.push({ url, init });
    return response;
  };

  return { fetchImpl, calls };
}

/**
 * 读取请求头中的指定字段（大小写不敏感）。
 * @param init - fetch 初始化参数
 * @param name - 头字段名
 * @returns 头字段值，不存在时返回 undefined
 */
function readHeader(init: RequestInit, name: string): string | undefined {
  const headers = (init.headers ?? {}) as Record<string, string>;
  const matchedKey = Object.keys(headers).find((key) => key.toLowerCase() === name.toLowerCase());

  return matchedKey ? headers[matchedKey] : undefined;
}

describe('fetchProviderModels', (): void => {
  it('requests the OpenAI-compatible models endpoint with bearer auth', async (): Promise<void> => {
    const { fetchImpl, calls } = createFetchSpy(createJsonResponse({ data: [{ id: 'gpt-4o' }] }));

    const [error] = await fetchProviderModels(createOptions(), fetchImpl);

    expect(error).toBeUndefined();
    expect(calls).toHaveLength(1);
    expect(calls[0].url).toBe('https://api.example.com/v1/models');
    expect(readHeader(calls[0].init, 'authorization')).toBe('Bearer sk-test');
  });

  it('trims trailing slashes from baseUrl before appending the endpoint', async (): Promise<void> => {
    const { fetchImpl, calls } = createFetchSpy(createJsonResponse({ data: [] }));

    await fetchProviderModels(createOptions({ baseUrl: 'https://api.example.com/v1///' }), fetchImpl);

    expect(calls[0].url).toBe('https://api.example.com/v1/models');
  });

  it('normalizes ids into chat models, drops non-chat models and de-duplicates entries', async (): Promise<void> => {
    const { fetchImpl } = createFetchSpy(
      createJsonResponse({
        data: [{ id: 'gpt-4o' }, { id: 'text-embedding-3-small' }, { id: 'tts-1' }, { id: 'gpt-4o' }, { id: 'gpt-4o-mini' }]
      })
    );

    const [error, models] = await fetchProviderModels(createOptions(), fetchImpl);

    expect(error).toBeUndefined();
    expect(models).toEqual([
      { id: 'gpt-4o', name: 'gpt-4o', type: 'chat', isEnabled: true },
      { id: 'gpt-4o-mini', name: 'gpt-4o-mini', type: 'chat', isEnabled: true }
    ]);
  });

  it('requests the Anthropic models endpoint with its own auth headers and pagination limit', async (): Promise<void> => {
    const { fetchImpl, calls } = createFetchSpy(createJsonResponse({ data: [{ id: 'claude-sonnet-5', display_name: 'Claude Sonnet 5' }], has_more: false }));

    const [error, models] = await fetchProviderModels(createOptions({ providerType: 'anthropic', baseUrl: 'https://api.anthropic.com' }), fetchImpl);

    expect(error).toBeUndefined();
    expect(calls[0].url).toBe('https://api.anthropic.com/v1/models?limit=1000');
    expect(readHeader(calls[0].init, 'x-api-key')).toBe('sk-test');
    expect(readHeader(calls[0].init, 'anthropic-version')).toBe('2023-06-01');
    expect(models).toEqual([{ id: 'claude-sonnet-5', name: 'Claude Sonnet 5', type: 'chat', isEnabled: true }]);
  });

  it('reports a validation error instead of requesting when apiKey is missing', async (): Promise<void> => {
    const { fetchImpl, calls } = createFetchSpy(createJsonResponse({ data: [] }));

    const [error] = await fetchProviderModels(createOptions({ apiKey: '   ' }), fetchImpl);

    expect(error).toEqual({ code: 'INVALID_REQUEST', message: '请先填写 API Key' });
    expect(calls).toHaveLength(0);
  });

  it('reports a validation error instead of requesting when baseUrl is missing', async (): Promise<void> => {
    const { fetchImpl, calls } = createFetchSpy(createJsonResponse({ data: [] }));

    const [error] = await fetchProviderModels(createOptions({ baseUrl: undefined }), fetchImpl);

    expect(error).toEqual({ code: 'INVALID_REQUEST', message: '请先填写 API 代理地址' });
    expect(calls).toHaveLength(0);
  });

  it('maps an unauthorized response to the normalized auth error', async (): Promise<void> => {
    const { fetchImpl } = createFetchSpy(createJsonResponse({ error: { message: 'Invalid API key' } }, 401));

    const [error] = await fetchProviderModels(createOptions(), fetchImpl);

    expect(error).toEqual({ code: 'UNAUTHORIZED', message: 'API Key 无效或已过期' });
  });

  it('maps a network failure to a request error carrying the original message', async (): Promise<void> => {
    const fetchImpl: ModelFetch = async () => {
      throw new TypeError('fetch failed');
    };

    const [error] = await fetchProviderModels(createOptions(), fetchImpl);

    expect(error?.code).toBe('REQUEST_FAILED');
    expect(error?.message).toContain('fetch failed');
  });

  it('reports a request error when the response body is not a model list', async (): Promise<void> => {
    const { fetchImpl } = createFetchSpy(new Response('<html>not json</html>', { status: 200 }));

    const [error] = await fetchProviderModels(createOptions(), fetchImpl);

    expect(error).toEqual({ code: 'REQUEST_FAILED', message: '无法解析服务商返回的模型列表' });
  });
});
