// 視覺風格：進場前選擇，場中不熱切換。與 Era 正交。

import {
  isVisualStyle,
  type VisualStyle,
} from './types'

export type { VisualStyle } from './types'

export const DEFAULT_VISUAL_STYLE: VisualStyle = 'modern'

export const VISUAL_STYLE_META: Record<
  VisualStyle,
  { id: VisualStyle; label: string; description: string }
> = {
  modern: {
    id: 'modern',
    label: '現代',
    description: '卡通／插畫渲染，平滑縮放',
  },
  retro: {
    id: 'retro',
    label: '復古',
    description: '像素硬邊，nearest-neighbor 放大',
  },
}

/**
 * 省略參數時用預設。明確傳入未知值必須丟錯，不可靜默回退。
 */
export function resolveVisualStyle(raw: string | null | undefined): VisualStyle {
  if (raw == null || raw === '') return DEFAULT_VISUAL_STYLE
  if (!isVisualStyle(raw)) {
    throw new Error(`未知視覺風格：${raw}（僅支援 modern / retro）`)
  }
  return raw
}

export function styleAssetAlias(style: VisualStyle, base: string): string {
  return `${style}:${base}`
}
