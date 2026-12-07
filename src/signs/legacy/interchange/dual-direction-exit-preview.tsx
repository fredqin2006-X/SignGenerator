import type {
  Sign,
} from '@/lib/types'
import {
  Board, Divider, GbSvg, Han, U, hanWidth, useGbFonts,
} from '@/signs/gb/kit'
import {
  cleanDirection,
} from '@/signs/render'

import {
  DiagonalArrow, DirectionBox, EXIT_PLAQUE_SPACE, ExitPlaque, LegacyShield,
  PLACE_GAP, SHIELD_HEIGHT, TWO_DIGIT_SHIELD, measureRoute,
} from './_gb-shared'

// E.213 c)：框内底部横链 8h，上边横链约 8.27h；采用较宽的链保留编号牌间隔。
const WIDTH = 2 * (0.6 + 1 + 0.2 + TWO_DIGIT_SHIELD) + 0.5
const HEIGHT = 0.6 + SHIELD_HEIGHT + 0.4 + 1 + 0.5 + 1 + 0.6

export function DualDirectionExitPreviewSign({
  sign,
}: { sign: Sign }) {
  const fonts = useGbFonts()
  const left = measureRoute(sign, 'left', 'G78')
  const right = measureRoute(sign, 'right', 'G78')
  const leftDirection = cleanDirection(sign.leftDirection, '东')
  const rightDirection = cleanDirection(sign.rightDirection, '西')
  const leftName = sign.exitName.trim() || '汕头'
  const rightName = sign.exitDestination.trim() || '贺州'
  const leftGrow = Math.max(0, left.width - TWO_DIGIT_SHIELD,
    hanWidth(leftName, 1, PLACE_GAP) - 2.2)
  const rightGrow = Math.max(0, right.width - TWO_DIGIT_SHIELD,
    hanWidth(rightName, 1, PLACE_GAP) - 2.2)
  const width = WIDTH + leftGrow + rightGrow
  const middle = WIDTH / 2 + leftGrow
  const y = EXIT_PLAQUE_SPACE
  const shieldY = y + 0.6
  const nameY = shieldY + SHIELD_HEIGHT + 0.4
  const arrowY = nameY + 1.5
  const number = sign.exitNumber || '133'

  // 旧模板固定两个箭头，对应图 267 c)；地名扩宽，不按字数换成较小的两行字。
  return <GbSvg width={width} height={HEIGHT + y}
    label={`${leftName} ${rightName} 出口 ${number} 双向出口预告`}>
    <ExitPlaque number={number} right={width} fonts={fonts} />
    <Board y={y} width={width} height={HEIGHT} />
    <Divider x1={middle} x2={middle} y1={shieldY} y2={nameY + 1} />
    <DirectionBox text={leftDirection} x={0.6} y={y + 0.9} fonts={fonts} />
    <LegacyShield route={left} x={1.8} y={shieldY} fonts={fonts} />
    <LegacyShield route={right} x={width - 1.8 - right.width} y={shieldY} fonts={fonts} />
    <DirectionBox text={rightDirection} x={width - 1.6} y={y + 0.9} fonts={fonts} />
    <Han text={leftName} x={middle / 2} y={nameY} anchor="middle"
      gap={PLACE_GAP} font={fonts.han} />
    <Han text={rightName} x={(middle + width) / 2} y={nameY} anchor="middle"
      gap={PLACE_GAP} font={fonts.han} />
    <DiagonalArrow x={middle / 2} y={arrowY} />
    <DiagonalArrow x={(middle + width) / 2} y={arrowY} />
  </GbSvg>
}

export const dualDirectionExitPreviewNaturalSize = {
  width: WIDTH * U,
  height: (HEIGHT + EXIT_PLAQUE_SPACE) * U,
  numberedExitWidth: 235 / 60 * U,
}
