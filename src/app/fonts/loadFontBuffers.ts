import {
  publicUrl,
} from '../lib/public-url'

import type {
  FontKey,
} from '../generators/svg-text'

export const FONT_FILES: Record<FontKey, string> = {
  han: 'SourceHanSansSC-Bold.otf',
  a: 'jtbz_A.ttf',
  b: 'jtbz_B.ttf',
  c: 'jtbz_C.ttf',
}

export const FONT_URLS = {
  han: publicUrl('/fonts/han'),
  a: publicUrl('/fonts/a'),
  b: publicUrl('/fonts/b'),
  c: publicUrl('/fonts/c'),
} as const

/** 启动时加载的字体。思源黑体（han，约 17 MB）目前没有标志用到，不预先下载。 */
const STARTUP_FONTS = ['a', 'b', 'c'] as const satisfies readonly FontKey[]

export type FontBuffers = Record<(typeof STARTUP_FONTS)[number], Uint8Array>
  & Partial<Record<FontKey, Uint8Array>>

export async function loadFontBuffers() {
  const entries = await Promise.all(
    STARTUP_FONTS.map(async (kind) => {
      const response = await fetch(FONT_URLS[kind])
      if (!response.ok) {
        throw new Error(`无法加载 ${kind.toUpperCase()} 型交通标志字体`)
      }
      const buffer = await response.arrayBuffer()
      return [kind, new Uint8Array(buffer)] as const
    }),
  )
  return Object.fromEntries(entries) as FontBuffers
}
