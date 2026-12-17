/**
 * @file markdownImage.ts
 * @description 统一编辑器和主进程对 Markdown 相对图片地址的判断。
 */

/**
 * 排除协议地址、绝对路径、网络共享路径和只有查询或锚点的引用。
 * @param src - Markdown 图片地址
 * @returns 是否需要相对文档所在目录解析
 */
export function isRelativeImage(src: string): boolean {
  return Boolean(src) && !/^(?:[a-z][a-z\d+.-]*:|[\\/#?])/i.test(src);
}
