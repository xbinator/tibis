/**
 * @file markdown.mts
 * @description 相对 Markdown 文档定位本地图片，校验后提供可直接显示的图片数据。
 */
import { readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import sharp from 'sharp';
import { isRelativeImage } from '../../../../shared/utils/markdownImage.js';
import { asyncTo } from '../../../../src/utils/asyncTo.js';

/** 与图片预览的单文件限制保持一致，避免将超大文件编码后跨进程传输。 */
const MAX_IMAGE_BYTES = 50 * 1024 * 1024;

/** 根据实际图片格式生成 MIME 类型，保留动图和矢量图的原始数据。 */
const IMAGE_MIME = new Map<string, string>([
  ['png', 'image/png'],
  ['jpeg', 'image/jpeg'],
  ['webp', 'image/webp'],
  ['gif', 'image/gif'],
  ['svg', 'image/svg+xml'],
  ['heif', 'image/avif']
]);

/**
 * 使用文件 URL 规则解析引用，保留文档目录中的特殊字符，仅解码一次图片路径。
 * @param documentPath - 编辑器持有的本地文档绝对路径
 * @param src - Markdown 图片地址
 * @returns 本地图片路径，无法解析时返回 null
 */
function resolveImagePath(documentPath: string, src: string): string | null {
  if (!path.isAbsolute(documentPath) || !isRelativeImage(src)) return null;
  try {
    const url = new URL(src, pathToFileURL(documentPath));
    if (url.protocol !== 'file:' || url.host) return null;
    return fileURLToPath(url);
  } catch {
    // 非法百分号转义等无效引用只影响当前图片。
    return null;
  }
}

/**
 * 只读取受支持的普通图片文件，避免将文档中的任意文件引用返回给渲染进程。
 * @param documentPath - 当前 Markdown 文件路径
 * @param src - 原始相对图片引用
 * @returns 供显示、预览与复制共用的 data URL，读取失败时返回 null
 */
export async function readMarkdownImage(documentPath: string, src: string): Promise<string | null> {
  const filePath = resolveImagePath(documentPath, src);
  if (!filePath || !/\.(?:png|apng|jpe?g|webp|gif|svg|avif)$/i.test(filePath)) return null;

  const [statError, info] = await asyncTo(stat(filePath));
  if (statError || !info.isFile() || !info.size || info.size > MAX_IMAGE_BYTES) return null;

  const [readError, bytes] = await asyncTo(readFile(filePath));
  if (readError || !bytes.length || bytes.length > MAX_IMAGE_BYTES) return null;

  // 仅验证头部信息，不重编码，防止将伪装成图片的文本文件直接传入页面。
  const [formatError, metadata] = await asyncTo(sharp(bytes).metadata());
  if (formatError) return null;
  const mime = IMAGE_MIME.get(metadata.format);
  return mime ? `data:${mime};base64,${bytes.toString('base64')}` : null;
}
