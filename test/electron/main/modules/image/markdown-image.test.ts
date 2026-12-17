/**
 * @file markdown-image.test.ts
 * @description 用临时 Markdown 目录验证主进程的图片读取与文件类型限制。
 */
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import sharp from 'sharp';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { registerImageHandlers } from '../../../../../electron/main/modules/image/ipc.mts';

/** 仅替换 Electron 的 IPC 传输，直接调用实际注册的处理函数。 */
type ImageHandler = (event: unknown, ...args: unknown[]) => Promise<unknown>;
const handlers = vi.hoisted((): Map<string, ImageHandler> => new Map());
const writeImage = vi.hoisted(() => vi.fn());
vi.mock('electron', () => ({
  ipcMain: { handle: handlers.set.bind(handlers) },
  clipboard: { writeImage },
  // 模拟仅接受 PNG 的原生剪贴板，保留真实的格式转换过程。
  nativeImage: {
    createFromBuffer: (bytes: Buffer) => ({ bytes, isEmpty: (): boolean => bytes.toString('ascii', 1, 4) !== 'PNG' })
  }
}));

/** 单像素 PNG，检查读取后没有改变图片内容。 */
const png = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jRZkAAAAASUVORK5CYII=';
let root: string;
let documentPath: string;
let imagePath: string;

/**
 * 通过图片 IPC 读取资源。
 * @param src - Markdown 中的原始图片地址
 * @param base - 所属文档路径
 * @returns 可展示的图片或空值
 */
async function readImage(src: string, base: string = documentPath): Promise<string | null> {
  const read = handlers.get('image:readMarkdownImage');
  expect(read).toBeDefined();
  return (await read!(null, base, src)) as string | null;
}

describe('Markdown 本地图片读取', (): void => {
  beforeAll(async (): Promise<void> => {
    registerImageHandlers();
    root = await mkdtemp(path.join(tmpdir(), 'tibis-md-image-'));
    documentPath = path.join(root, '文档 #1', 'note.md');
    imagePath = path.join(root, '图 片#1.PNG');
    await mkdir(path.dirname(documentPath));
    await writeFile(documentPath, '![封面](../图%20片%231.PNG)');
    await writeFile(imagePath, Buffer.from(png, 'base64'));
    await writeFile(path.join(root, 'cover.svg'), '<svg xmlns="http://www.w3.org/2000/svg" width="1" height="1"></svg>');
    await writeFile(path.join(root, 'fake.png'), 'private text');
  });

  afterAll(async (): Promise<void> => {
    await rm(root, { recursive: true, force: true });
  });

  it('按文档目录处理上级目录、中文、编码空格和井号，排除查询与锚点', async (): Promise<void> => {
    expect(await readImage('../图%20片%231.PNG?v=2#preview')).toBe(`data:image/png;base64,${png}`);
  });

  it('支持同目录、省略 ./ 和反斜线分隔的路径', async (): Promise<void> => {
    const base = path.join(root, 'other.md');
    expect(await readImage('cover.svg', base)).toMatch(/^data:image\/svg\+xml;base64,/);
    expect(await readImage('./cover.svg', base)).toBe(await readImage('..\\cover.svg'));
  });

  it('不将绝对地址、其他协议、无基准路径或非图片交给页面', async (): Promise<void> => {
    expect(await readImage('cover.svg', 'note.md')).toBeNull();
    const blocked = [imagePath, pathToFileURL(imagePath).href, '//host/image.png', 'https://example.org/image.png', 'note.md', '../bad%xy.png', '../fake.png'];
    const results = await Promise.all(blocked.map((src: string): Promise<string | null> => readImage(src)));
    expect(results).toEqual(blocked.map((): null => null));
  });

  it('复制系统不能直接解码的 SVG 时，仅将剪贴板内容转换成 PNG', async (): Promise<void> => {
    const src = await readImage('../cover.svg');
    const bytes = Buffer.from(src!.split(',')[1], 'base64');
    await handlers.get('image:copyToClipboard')!(null, bytes);
    const copied = writeImage.mock.calls[0][0] as { bytes: Buffer };
    expect(await sharp(copied.bytes).metadata()).toMatchObject({ format: 'png', width: 1, height: 1 });
    expect(await readImage('../cover.svg')).toBe(src);
  });
});
