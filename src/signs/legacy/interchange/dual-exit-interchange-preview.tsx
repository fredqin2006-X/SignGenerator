import type {
  Sign,
} from '@/lib/types'
import {
  Board, Distance, GbArrow, GbSvg, Han, distanceWidth, hanWidth, useGbFonts,
} from '@/signs/gb/kit'
import {
  cleanExitDistance, cleanExitDistanceUnit,
} from '@/signs/render'

import {
  CurvedBranch, EXIT_PLAQUE_SPACE, ExitPlaque, LegacyShield,
  PLACE_GAP, SHIELD_HEIGHT, measureRoute,
} from './_gb-shared'

export function DualExitInterchangePreviewSign({
  sign,
}: { sign: Sign }) {
  const fonts = useGbFonts()
  const first = measureRoute(sign, 'left', 'G55')
  const second = measureRoute(sign, 'right', 'G55')
  const firstName = sign.exitName.trim() || '永州'
  const secondName = sign.exitDestination.trim() || '广州'
  const number = sign.exitNumber || '360'
  const distance = cleanExitDistance(sign.exitDistance || '3').trim()
  const unit = cleanExitDistanceUnit(sign.exitDistanceUnit)

  // E.217：箭头盒宽 2.2h、高 5h，与编号牌间隔 0.3h。
  const y = EXIT_PLAQUE_SPACE
  const height = 0.6 + 5 + 0.6 + 0.2
  const shieldX = 0.6 + 2.2 + 0.3
  const shieldY = y + 0.7
  const secondShieldY = shieldY + SHIELD_HEIGHT + 0.4
  const nameX = shieldX + Math.max(first.width, second.width) + 0.3
  const distanceCenter = shieldX + Math.max(first.width, second.width) / 2 + 0.9
  const width = Math.max(
    nameX + Math.max(2.2, hanWidth(firstName, 1, PLACE_GAP), hanWidth(secondName, 1, PLACE_GAP)),
    distanceCenter + distanceWidth(fonts.latin, distance, unit) / 2,
  ) + 0.6
  const arrowX = 1.1
  const arrowY = y + 0.6
  const bottom = arrowY + 5

  return <GbSvg width={width} height={height + y}
    label={`${first.code} ${firstName} ${second.code} ${secondName} ${distance} ${unit} 双出口预告`}>
    <ExitPlaque number={number} right={width} fonts={fonts} />
    <Board y={y} width={width} height={height} />
    <GbArrow x={arrowX} y={arrowY} a={1} shaft={4} />
    <CurvedBranch x={arrowX} bottom={arrowY + 2.6}
      tipX={2.8} tipY={arrowY + 0.91} a={0.8} />
    <CurvedBranch x={arrowX} bottom={bottom}
      tipX={2.8} tipY={arrowY + 2.81} a={0.8} />
    <LegacyShield route={first} x={shieldX} y={shieldY} fonts={fonts} />
    <LegacyShield route={second} x={shieldX} y={secondShieldY} fonts={fonts} />
    <Han text={firstName} x={nameX} y={y + 1} gap={PLACE_GAP} font={fonts.han} />
    <Han text={secondName} x={nameX} y={y + 3.1} gap={PLACE_GAP} font={fonts.han} />
    <Distance value={distance} unit={unit} x={distanceCenter} anchor="middle"
      y={secondShieldY + SHIELD_HEIGHT + 0.4} font={fonts.latin} />
  </GbSvg>
}
