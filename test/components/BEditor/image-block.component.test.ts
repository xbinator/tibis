/**
 * @file image-block.component.test.ts
 * @description 通过真实富文本面板验证图片显示、预览、复制与 Markdown 持久化。
 * @vitest-environment jsdom
 */
import { createPinia } from 'pinia';
import { EditorContent } from '@tiptap/vue-3';
import { enableAutoUnmount, flushPromises, mount, type VueWrapper } from '@vue/test-utils';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import PaneRichEditor from '@/components/BEditor/panes/PaneRichEditor.vue';
import type { EditorState } from '@/components/BEditor/types';

/** 仅替换系统交互，保留 Tiptap 解析和 Vue NodeView 挂载。 */
const { copyImage, previewImage } = vi.hoisted(() => ({ copyImage: vi.fn(), previewImage: vi.fn() }));
vi.mock('@/hooks/useClipboard', () => ({ useClipboard: () => ({ copyImage }) }));
vi.mock('@/hooks/useImagePreview', () => ({ useImagePreview: () => ({ previewImage }) }));
vi.mock('@/hooks/useNavigate', () => ({ useNavigate: () => ({}) }));
vi.mock('@/components/BEditor/hooks/useInlineCompletion', () => ({
  useInlineCompletion: () => ({ destroy: vi.fn(), mount: vi.fn() })
}));

const readMarkdownImage = vi.fn<(documentPath: string, src: string) => Promise<string | null>>();
const imageUrl = 'data:image/png;base64,iVBORw0KGgo=';
const notePath = '/home/user/notes/guide.md';
const markdown = '![示例](./images/demo.png "插图")';

/**
 * 构造同一编辑器另存到不同目录时的文档状态。
 * @param path - 当前文档路径
 * @returns 编辑器状态
 */
function note(path: string | null): EditorState {
  return { id: 'note', name: 'guide', ext: 'md', path, content: markdown };
}

/**
 * 等待真实编辑器及其图片节点挂载完成。
 * @param path - 文档路径
 * @param content - Markdown 内容
 * @returns 富文本面板
 */
async function mountPane(path: string | null, content: string = markdown): Promise<VueWrapper> {
  const pane = mount(PaneRichEditor, {
    props: { editorState: { ...note(path), content }, value: content },
    global: { plugins: [createPinia()], stubs: { CurrentBlockMenu: true, BIcon: true, BButton: true } }
  });
  await flushPromises();
  return pane;
}

enableAutoUnmount(afterEach);

describe('富文本中的 Markdown 图片', (): void => {
  beforeEach((): void => {
    readMarkdownImage.mockReset().mockResolvedValue(imageUrl);
    vi.stubGlobal('electronAPI', { readMarkdownImage });
  });

  afterEach((): void => {
    vi.unstubAllGlobals();
    vi.clearAllMocks();
  });

  it('显示、预览和复制同一张本地图片，序列化仍保留原始相对路径', async (): Promise<void> => {
    const pane = await mountPane(notePath);
    const image = pane.get('img');
    expect(image.attributes('src')).toBe(imageUrl);
    expect(readMarkdownImage).toHaveBeenCalledWith(notePath, './images/demo.png');
    expect(image.attributes('alt')).toBe('示例');
    expect(image.attributes('title')).toBe('插图');

    await image.trigger('click');
    await pane.get('button[aria-label="复制图片"]').trigger('click');
    expect(previewImage).toHaveBeenCalledWith(expect.objectContaining({ images: [{ src: imageUrl }] }));
    expect(copyImage).toHaveBeenCalledWith(imageUrl, expect.any(Object));
    expect(pane.getComponent(EditorContent).props('editor')?.getMarkdown().trim()).toBe(markdown);
    expect(pane.emitted('update:value')).toBeUndefined();
  });

  it('带空格的相对路径在富文本编辑和重新解析后仍是图片', async (): Promise<void> => {
    const content = '![截图](<../图片/设计 稿.png> "首页")';
    const pane = await mountPane(notePath, content);
    const editor = pane.getComponent(EditorContent).props('editor');
    expect(readMarkdownImage).toHaveBeenCalledWith(notePath, '../图片/设计 稿.png');
    const saved = editor?.getMarkdown().trim();
    expect(saved).toBe(content);
    const reopened = await mountPane(notePath, saved);
    expect(reopened.get('img').attributes('src')).toBe(imageUrl);
    expect(readMarkdownImage).toHaveBeenCalledTimes(2);
  });

  it('另存后按新目录重新加载，忽略旧目录迟到的图片', async (): Promise<void> => {
    const previous = Promise.withResolvers<string | null>();
    readMarkdownImage.mockReturnValueOnce(previous.promise);
    const pane = await mountPane(notePath);
    expect(pane.find('img[src]').exists()).toBe(false);
    await pane.setProps({ editorState: note('/home/user/archive/guide.md') });
    await flushPromises();
    previous.resolve(null);
    await flushPromises();
    expect(readMarkdownImage).toHaveBeenLastCalledWith('/home/user/archive/guide.md', './images/demo.png');
    expect(pane.get('img').attributes('src')).toBe(imageUrl);
    expect(pane.text()).not.toContain('图片加载失败');
  });

  it('无路径时不从应用目录取图，保存后恢复显示，找不到图片时禁用复制', async (): Promise<void> => {
    const pane = await mountPane(null);
    expect(readMarkdownImage).not.toHaveBeenCalled();
    expect(pane.find('img[src]').exists()).toBe(false);
    await pane.setProps({ editorState: note(notePath) });
    await flushPromises();
    expect(pane.get('img').attributes('src')).toBe(imageUrl);

    readMarkdownImage.mockResolvedValueOnce(null);
    await pane.setProps({ value: '![缺图](missing.png)' });
    await flushPromises();
    expect(pane.text()).toContain('图片加载失败');
    expect(pane.find('button[aria-label="复制图片"]').exists()).toBe(false);
  });

  it.each(['https://example.org/photo.jpg', imageUrl, 'blob:https://example.org/id'])('保留 %s 地址且不读磁盘', async (src: string): Promise<void> => {
    const pane = await mountPane(notePath, `![示例](${src})`);
    expect(pane.get('img').attributes('src')).toBe(src);
    expect(readMarkdownImage).not.toHaveBeenCalled();
  });
});
