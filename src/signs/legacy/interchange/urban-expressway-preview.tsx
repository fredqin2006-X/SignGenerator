import type {
  Sign,
} from '@/lib/types'
import {
  Board, Distance, GbSvg, U, distanceWidth, hanWidth, useGbFonts,
} from '@/signs/gb/kit'
import {
  EntranceFooter, PlaceRow, RoadNameBand, SIDE_INSET, entranceFooterWidth, placeRowWidth,
} from '@/signs/legacy/exit/_gb-shared'
import {
  ExitDirectionArrow,
} from '@/signs/legacy/exit/right-exit-arrow'
import {
  cleanDirection, cleanEntranceArrowDirection, cleanEntranceDistance, cleanExitDistance,
  cleanExitDistanceUnit, cleanExitText,
} from '@/signs/render'

export function UrbanExpresswayExitPreviewSign({
  sign,
}: { sign: Sign }) {
  const fonts = useGbFonts()
  const roadName = cleanExitText(sign.urbanRoadName, '南北高架路', 12)
  const cardinal = sign.urbanExitDirectionVisible
    ? cleanDirection(sign.urbanDirection, '北')
    : undefined
  const suffix = sign.urbanExitDestinationDirectionVisible ? '方向' : ''
  const places = [`${cleanExitText(sign.urbanDestination, '共和新路立交', 12)}${suffix}`]
  if (sign.urbanExitSecondDestinationVisible) {
    places.push(`${cleanExitText(sign.exitDestination, '沪太路', 12)}${suffix}`)
  }
  const direction = cleanEntranceArrowDirection(sign.entranceArrowDirection)
  // 隐藏距离或留空时取 E.211（只有居中箭头）。
  const distance = sign.entranceDistanceVisible ? cleanExitDistance(sign.exitDistance).trim() : ''
  const unit = cleanExitDistanceUnit(sign.exitDistanceUnit)
  const gap = 0.2
  const numberWidth = distanceWidth(fonts.latin, distance, unit)
  // E.210：底行两侧各留 1.2h，500 m 这类宽距离外移到 0.6h；箭头占 1h 方格，与距离隔 0.4h。
  const wideDistance = numberWidth > 2
  const edge = wideDistance ? SIDE_INSET : 1.2
  // E.210 / E.211：印刷总尺寸 6.2h × 5.6h，顶带下留 0.4h 后横排地名。
  const width = Math.max(
    6.2,
    hanWidth(roadName, 1, gap) + (cardinal ? 1.2 : 0) + 2 * SIDE_INSET,
    placeRowWidth(places, gap) + 2 * SIDE_INSET,
    distance ? numberWidth + 0.4 + 1 + 2 * edge : 0,
  )
  const height = 5.6
  // E.210a 左出时箭头在左、距离在右。右出镜像，直出沿用距离在左的排列。
  const left = direction === 'left'
  const arrowX = !distance ? width / 2 : left ? edge + 0.5 : width - edge - 0.5
  const distanceX = left ? width - edge : edge
  const label = [roadName, cardinal, ...places, distance && `${distance} ${unit}`,
    distance ? '无编号城市快速路出口预告' : '无编号城市快速路出口方向']
    .filter(Boolean).join(' ')

  return <GbSvg width={width} height={height} label={label}>
    <g data-generated="urban-expressway-exit-preview">
      <Board width={width} height={height} />
      <RoadNameBand name={roadName} width={width} gap={gap} direction={cardinal} fonts={fonts} />
      <PlaceRow places={places} width={width} y={2.5} gap={gap} fonts={fonts} />
      <ExitDirectionArrow
        direction={direction} x={arrowX * U} y={4.5 * U}
        scale={direction === 'front' ? 2 / 1.28 : 2}
      />
      <Distance
        value={distance} unit={unit} x={distanceX} y={4}
        anchor={left ? 'end' : 'start'} font={fonts.latin}
      />
    </g>
  </GbSvg>
}

export function UrbanExpresswayEntrancePreviewSign({
  sign,
}: { sign: Sign }) {
  const fonts = useGbFonts()
  const roadName = cleanExitText(sign.urbanRoadName, '九水路', 12)
  const places = [
    sign.urbanDestination || '李沧',
    sign.exitDestination || '崂山',
  ]
  const distance = sign.urbanEntranceDistanceVisible ? cleanEntranceDistance(sign.exitDistance) : ''
  // E.196a：直行入口主牌 6h × 5.5h，顶带和地名字格分别从 0.6h、2.5h 起。
  const gap = 0.1
  const footer = {
    direction: 'front', distance, unit: 'm', fonts,
  } as const
  const width = Math.max(
    6,
    hanWidth(roadName, 1, gap) + 2 * SIDE_INSET,
    placeRowWidth(places, gap) + 2 * SIDE_INSET,
    entranceFooterWidth(footer) + 0.8,
  )
  const height = 5.5
  const label = `${roadName} ${places.join(' ')} 入口${distance ? ` ${distance} m` : ''}`

  return <GbSvg width={width} height={height} label={`${label} 无编号城市快速路入口预告`}>
    <g data-generated="urban-expressway-entrance-preview">
      <Board width={width} height={height} />
      <RoadNameBand name={roadName} width={width} gap={gap} fonts={fonts} />
      <PlaceRow places={places} width={width} y={2.5} gap={gap} fonts={fonts} />
      <EntranceFooter width={width} y={3.5} {...footer} />
    </g>
  </GbSvg>
}
