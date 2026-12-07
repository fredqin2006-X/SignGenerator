import type {
  Sign,
} from '@/lib/types'
import {
  Board, Distance, Divider, FRAME_INSET, GbSvg, Han, U,
  distanceWidth, hanWidth, useGbFonts,
} from '@/signs/gb/kit'
import {
  cleanDirection, cleanExitDistance, cleanExitDistanceUnit,
} from '@/signs/render'
import {
  useSignColors,
} from '@/signs/shared/sign-colors'

import {
  DirectionBox, EXIT_PLAQUE_SPACE, ExitPlaque, ExitTurn, LegacyShield,
  PLACE_GAP, SHIELD_HEIGHT, TWO_DIGIT_SHIELD, measureRoute,
} from './_gb-shared'

function ForkArrow({
  x, y,
}: { x: number; y: number }) {
  const {
    text,
  } = useSignColors()
  // E.216：按 2h×2.6h 外接框重画连续的 Y 形轮廓，曲率按图推定。
  return <path
    transform={`translate(${x * U} ${y * U}) scale(${U})`}
    fill={text}
    d="M-1 0h0.48l0.23 0.23h-0.32C-0.27 0.58 -0.11 0.86 0 1.16
      C0.11 0.86 0.27 0.58 0.61 0.23H0.29L0.52 0h0.48v0.49l-0.23 0.24v-0.31
      C0.38 0.81 0.14 1.19 0.14 1.94v0.66h-0.28v-0.66
      C-0.14 1.19 -0.38 0.81 -0.77 0.42v0.31L-1 0.49Z"
  />
}

export function RoadForkPreviewSign({
  sign,
}: { sign: Sign }) {
  const fonts = useGbFonts()
  const left = measureRoute(sign, 'left', 'G72')
  const right = measureRoute(sign, 'right', 'G80')
  const leftDirection = cleanDirection(sign.leftDirection, '北')
  const rightDirection = cleanDirection(sign.rightDirection, '东')
  const leftName = sign.exitName.trim()
  const rightName = sign.exitDestination.trim()
  const number = sign.exitNumber || '360'
  const distance = cleanExitDistance(sign.exitDistance).trim()
  const unit = cleanExitDistanceUnit(sign.exitDistanceUnit)

  // E.216：总宽以印刷的 16.3h 为准，横链换算为约 16.27h。
  // 左右列独立扩宽，保持中央 2h 分岔箭头框和两侧底部箭头尺寸。
  const leftGrow = Math.max(0, left.width - TWO_DIGIT_SHIELD,
    hanWidth(leftName, 1, PLACE_GAP) - 2.2)
  const rightGrow = Math.max(0, right.width - TWO_DIGIT_SHIELD,
    hanWidth(rightName, 1, PLACE_GAP) - 2.2,
    distanceWidth(fonts.latin, distance, unit) - 1.8)
  const width = 16.3 + leftGrow + rightGrow
  const middle = 8.15 + leftGrow
  const leftShieldX = middle - 2.4 - left.width
  const rightShieldX = middle + 2.4
  const y = EXIT_PLAQUE_SPACE
  const shieldY = y + FRAME_INSET + 0.4
  const nameY = shieldY + SHIELD_HEIGHT + 0.4
  const bottom = nameY + 2.7
  const height = bottom - y + 0.6
  const forkY = bottom - 2.6

  return <GbSvg width={width} height={height + y}
    label={`${leftName} ${rightName} 出口 ${number} ${distance} ${unit} 道路分岔预告`}>
    <ExitPlaque number={number} right={width} fonts={fonts} />
    <Board y={y} width={width} height={height} />
    <Divider x1={middle} x2={middle} y1={y + FRAME_INSET} y2={shieldY + SHIELD_HEIGHT} />
    <DirectionBox text={leftDirection} x={leftShieldX - 1.2} y={y + 0.9} fonts={fonts} />
    <LegacyShield route={left} x={leftShieldX} y={shieldY} fonts={fonts} />
    <LegacyShield route={right} x={rightShieldX} y={shieldY} fonts={fonts} />
    <DirectionBox text={rightDirection} x={rightShieldX + right.width + 0.3}
      y={y + 0.9} fonts={fonts} />
    <Han text={leftName} x={middle - 2.9 - leftGrow / 2} y={nameY}
      anchor="end" gap={PLACE_GAP} font={fonts.han} />
    <Han text={rightName} x={middle + 2.6} y={nameY} gap={PLACE_GAP} font={fonts.han} />
    <ForkArrow x={middle} y={forkY} />
    <ExitTurn x={1.25} bottom={bottom} left />
    <Distance value={distance} unit={unit} x={middle + 2.7} y={bottom - 1} font={fonts.latin} />
    <ExitTurn x={width - 1.4} bottom={bottom} yellow />
  </GbSvg>
}
