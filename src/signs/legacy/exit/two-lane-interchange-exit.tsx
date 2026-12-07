import type {
  Sign,
} from '@/lib/types'
import {
  Board, Divider, FRAME_INSET, GbArrow, GbSvg, Han, hanWidth, useGbFonts,
} from '@/signs/gb/kit'
import {
  CurvedBranch, DirectionBox, EXIT_PLAQUE_SPACE, ExitPlaque, ExitTurn, LegacyShield,
  PLACE_GAP, SHIELD_HEIGHT, TWO_DIGIT_SHIELD, measureRoute,
} from '@/signs/legacy/interchange/_gb-shared'
import {
  cleanDirection,
} from '@/signs/render'

export function TwoLaneInterchangeExitSign({
  sign,
}: { sign: Sign }) {
  const fonts = useGbFonts()
  const left = measureRoute(sign, 'left', 'G0421')
  const right = measureRoute(sign, 'right', 'G15')
  const leftDirection = cleanDirection(sign.leftDirection, '北')
  const rightDirection = cleanDirection(sign.rightDirection, '东')
  const leftName = sign.exitName.trim()
  const rightName = sign.exitDestination.trim()
  const number = sign.exitNumber || '360'

  // E.218：顶边链按两个 125 cm 编号牌换算；无标注总宽，以顶边链留足编号牌间隔。
  const leftGrow = Math.max(0, left.width - TWO_DIGIT_SHIELD,
    hanWidth(leftName, 1, PLACE_GAP) - 2.2)
  const rightGrow = Math.max(0, right.width - TWO_DIGIT_SHIELD,
    hanWidth(rightName, 1, PLACE_GAP) - 2.2)
  const leftShieldX = 0.2 + 1.9 + 1 + 0.2
  const middle = leftShieldX + TWO_DIGIT_SHIELD + 2.8 + leftGrow
  const rightShieldX = middle + 1.8
  const width = rightShieldX + TWO_DIGIT_SHIELD + 0.3 + 1 + 1.8 + 0.2 + rightGrow
  const y = EXIT_PLAQUE_SPACE
  const shieldY = y + FRAME_INSET + 0.4
  const nameY = shieldY + SHIELD_HEIGHT + 0.4
  const arrowY = y + 2.4
  const bottom = arrowY + 2.7
  const height = bottom - y + 0.6
  const straightX = middle - 0.85

  return <GbSvg width={width} height={height + y}
    label={`${leftName} ${rightName} 出口 ${number} 2车道立交枢纽出口标志`}>
    <ExitPlaque number={number} right={width} fonts={fonts} />
    <Board width={width} height={height} y={y} />
    <Divider x1={middle} x2={middle} y1={y + FRAME_INSET} y2={shieldY + SHIELD_HEIGHT} />
    <DirectionBox text={leftDirection} x={leftShieldX - 1.2} y={y + 0.9} fonts={fonts} />
    <LegacyShield route={left} x={leftShieldX} y={shieldY} fonts={fonts} />
    <LegacyShield route={right} x={rightShieldX} y={shieldY} fonts={fonts} />
    <DirectionBox text={rightDirection} x={rightShieldX + right.width + 0.3}
      y={y + 0.9} fonts={fonts} />
    <Han text={leftName} x={2.6} y={nameY} gap={PLACE_GAP} font={fonts.han} />
    <Han text={rightName} x={rightShieldX} y={nameY} gap={PLACE_GAP} font={fonts.han} />
    <GbArrow x={1.1} y={bottom - 1.5} a={1} shaft={0.5} />
    <GbArrow x={straightX} y={arrowY} a={1} shaft={1.7} />
    <CurvedBranch x={straightX} bottom={bottom}
      tipX={straightX + 2} tipY={arrowY + 0.95} a={0.88} />
    <ExitTurn x={width - 1.35} bottom={bottom} yellow />
  </GbSvg>
}
