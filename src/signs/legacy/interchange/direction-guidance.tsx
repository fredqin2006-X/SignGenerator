import type {
  Sign,
} from '@/lib/types'
import {
  Board, GbSvg, useGbFonts,
} from '@/signs/gb/kit'
import {
  cleanDirection,
} from '@/signs/render'

import {
  DiagonalArrow, DirectionBox, LegacyShield, SHIELD_HEIGHT, measureRoute,
} from './_gb-shared'

export function DirectionGuidanceSign({
  sign,
}: { sign: Sign }) {
  const fonts = useGbFonts()
  const left = cleanDirection(sign.leftDirection, '东')
  const right = cleanDirection(sign.rightDirection, '西')
  const route = measureRoute(sign, 'left', 'G78')
  // 无直接图例：保留旧版三行布局，借用 E.200 方位框和 E.213 斜箭头。
  // 参照表 6 推定框内边距 0.4h；按 E.200 取箭头与方位框间隔 0.5h。
  const width = Math.max(2.5, route.width) + 1.2
  const middle = width / 2
  const top = 0.6
  const shieldY = top + 1 + 0.4
  const bottomY = shieldY + SHIELD_HEIGHT + 0.4
  const height = bottomY + 1 + 0.6

  return <GbSvg width={width} height={height} label={`${left} ${route.code} ${right} 分向指路标志`}>
    <Board width={width} height={height} />
    <DiagonalArrow x={middle - 0.75} y={top} left />
    <DirectionBox text={left} x={middle + 0.25} y={top} fonts={fonts} />
    <LegacyShield route={route} x={middle - route.width / 2} y={shieldY} fonts={fonts} />
    <DirectionBox text={right} x={middle - 1.25} y={bottomY} fonts={fonts} />
    <DiagonalArrow x={middle + 0.75} y={bottomY} />
  </GbSvg>
}
