import {
  Han, Latin, Rect, U, latinWidth,
} from '@/signs/gb/kit'
import {
  splitExitNumber,
} from '@/signs/render'
import {
  useSignColors,
} from '@/signs/shared/sign-colors'

import type {
  Font,
} from '@pdf-lib/fontkit'

export const NUMBERED_EXIT_WIDTH = 221.64
export const NUMBERED_EXIT_HEIGHT = 91.34
export const NUMBERED_EXIT_RIGHT_MARGIN = 0
export const NUMBERED_EXIT_TOP_SPACE = 104.34
export const NUMBERED_EXIT_Y = -98.34

interface NumberedExitSignNodeProps {
  exitNumber: string
  exitSuffix?: string
  fontChinese: Font
  fontLatin: Font
  x: number
  y: number
  width?: number
  color?: string
  exitLabel?: 'exit' | 'left-exit'
}

export function NumberedExitSignNode({
  exitNumber, exitSuffix = '', fontChinese, fontLatin, x, y, width = NUMBERED_EXIT_WIDTH,
  color, exitLabel = 'exit',
}: NumberedExitSignNodeProps) {
  const {
    resolve,
  } = useSignColors()
  const plate = color ?? resolve('green')
  const white = resolve('white')
  const leftExit = exitLabel === 'left-exit'
  // 旧数据把字母后缀直接写在编号里（如 133A-B）；单独传入的 exitSuffix 优先。
  const parts = splitExitNumber(exitNumber)
  const number = parts.digits || '360'
  const suffix = (exitSuffix || parts.suffix).toUpperCase().replace(/[^A-Z-]/g, '')
    .replace(/-{2,}/g, '-').replace(/^-/, '').replace(/-$/, '').slice(0, 3)

  // E.207：以 30 cm 为本牌字高；总宽取 235/300 cm，椭圆高 80 cm。
  const cm = 1 / 30
  const boardWidth = (suffix ? 300 : 235) * cm
  const height = 100 * cm
  const ovalWidth = (suffix ? 195 : 130) * cm
  const center = 93 * cm + ovalWidth / 2
  const digits = latinWidth(fontLatin, number, 50 * cm)
  const suffixWidth = latinWidth(fontLatin, suffix, 30 * cm, {
    reference: 'AB',
  })
  const gap = suffix ? 0.1 : 0
  const contentWidth = digits + gap + suffixWidth
  const fit = Math.min(1, (ovalWidth - 30 * cm) / contentWidth)
  const start = center - contentWidth * fit / 2
  const bottom = height / 2 + 25 * cm * fit

  // 保留旧调用方预留的视框，按 E.207 等比绘制并贴齐出口侧。
  return <svg
    x={x} y={y} width={width} height={width * NUMBERED_EXIT_HEIGHT / NUMBERED_EXIT_WIDTH}
    preserveAspectRatio={leftExit ? 'xMinYMin meet' : 'xMaxYMin meet'}
    viewBox={`0 0 ${boardWidth * U} ${height * U}`} aria-hidden="true"
  >
    <Rect x={0} y={0} width={boardWidth} height={height} radius={0.4} fill={plate} />
    <Rect
      x={0.1} y={0.1} width={boardWidth - 0.2} height={height - 0.2}
      radius={0.3} fill={white}
    />
    <Rect
      x={0.2} y={0.2} width={boardWidth - 0.4} height={height - 0.4}
      radius={0.2} fill={plate}
    />
    <ellipse
      cx={center * U} cy={height * U / 2}
      rx={ovalWidth * U / 2} ry={40 * cm * U} fill={white}
    />
    {leftExit && <Han
      text="左" x={49 * cm} y={15 * cm} anchor="middle" font={fontChinese} fill={white}
    />}
    <Han
      text="出口" x={49 * cm} y={(leftExit ? 55 : 35) * cm} gap={8 * cm} anchor="middle"
      font={fontChinese} fill={white}
    />
    <Latin
      text={number} x={start} y={bottom - 50 * cm * fit} size={50 * cm * fit}
      font={fontLatin} fill={plate}
    />
    {suffix && <Latin
      text={suffix} x={start + (digits + gap) * fit} y={bottom - 30 * cm * fit}
      size={30 * cm * fit} reference="AB" font={fontLatin} fill={plate}
    />}
  </svg>
}

export const expandCanvasForNumberedExit = (svg: string, width: number, height: number) =>
  svg
    .replace(/width="[^"]+"/, `width="${width}"`)
    .replace(/height="[^"]+"/, `height="${height + NUMBERED_EXIT_TOP_SPACE}"`)
    .replace(
      /viewBox="[^"]+"/,
      `viewBox="0,${-NUMBERED_EXIT_TOP_SPACE},${width},${height + NUMBERED_EXIT_TOP_SPACE}"`,
    )
