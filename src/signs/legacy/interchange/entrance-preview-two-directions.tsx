import type {
  Sign,
} from '@/lib/types'
import {
  Board, EXPRESSWAY_SHIELD_HEIGHT, GbSvg, Han, Rect, U, useGbFonts,
} from '@/signs/gb/kit'
import {
  EntranceFooter, PlaceRow, SIDE_INSET, entranceFooterWidth, placeRowWidth,
} from '@/signs/legacy/exit/_gb-shared'
import {
  cleanDirection, cleanEntranceArrowDirection, cleanEntranceDistance,
  cleanExitRoute, routeSignWidth,
} from '@/signs/render'
import {
  RouteSignNode,
} from '@/signs/shared/route-signs/route-sign'
import {
  useSignColors,
} from '@/signs/shared/sign-colors'

export function EntrancePreviewTwoDirectionsSign({
  sign,
}: { sign: Sign }) {
  const fonts = useGbFonts()
  const {
    plate,
  } = useSignColors()
  const direction = cleanEntranceArrowDirection(sign.entranceArrowDirection)
  const twoDirections = sign.entranceSecondDirectionEnabled
  const kind = sign.rightRouteKind
  const route = kind === 'urban-road'
    ? sign.rightRoute
    : cleanExitRoute(sign.rightRoute, 'G15', kind)
  // E.194 / E.195：编号牌高 100 cm，以主牌字高 60 cm 折算，顶边留 0.6h。
  const shieldHeight = EXPRESSWAY_SHIELD_HEIGHT
  const shieldWidth = routeSignWidth(route, shieldHeight, kind)
  const shieldY = 0.6
  const placeY = shieldY + shieldHeight + 0.4
  // E.194a、b 的地名字距 0.1h；保留单方向旧选项，按 E.195 取 0.2h。
  const gap = twoDirections ? 0.1 : 0.2
  const first = (sign.exitName || '汕头').replace(/\s+/gu, '')
  const places = twoDirections
    ? [first, (sign.exitDestination || '深圳').replace(/\s+/gu, '')]
    : [`${first}方向`]
  const leftCardinal = twoDirections && sign.entranceLeftCardinalDirectionVisible
    ? cleanDirection(sign.entranceLeftCardinalDirection, '西')
    : ''
  const rightCardinal = twoDirections
    ? sign.entranceRightCardinalDirectionVisible
      ? cleanDirection(sign.entranceRightCardinalDirection, '东')
      : ''
    : cleanDirection(sign.entranceCardinalDirection, '南')
  // E.194 无方位框。双方向的可选方位框按旧比例推定 0.6h，E.195 单方向框为 1h。
  const cardinalSize = twoDirections ? 0.6 : 1
  const cardinalGap = 0.2
  const cardinalY = shieldY + (shieldHeight - cardinalSize) / 2
  const leftWidth = leftCardinal ? cardinalSize + cardinalGap : 0
  const rightWidth = rightCardinal ? cardinalSize + cardinalGap : 0
  const headerWidth = twoDirections
    ? shieldWidth + 2 * Math.max(leftWidth, rightWidth)
    : shieldWidth + rightWidth
  const distance = direction === 'front' && sign.entranceDistanceVisible
    ? cleanEntranceDistance(sign.exitDistance)
    : ''
  const footer = {
    direction, distance, unit: sign.entranceDistanceUnit, fonts,
  }
  // E.194 / E.195：外宽 6h，底链 5.6h 另含两侧各 0.2h，未印总高则按竖链推定。
  const width = Math.max(
    6,
    headerWidth + 2 * SIDE_INSET,
    placeRowWidth(places, gap) + (twoDirections ? 2 * SIDE_INSET : 1.4),
    entranceFooterWidth(footer) + 0.8,
  )
  const height = placeY + 1 + 1.8 + 0.2
  const shieldX = twoDirections ? (width - shieldWidth) / 2 : (width - headerWidth) / 2
  const cardinals = [
    {
      text: leftCardinal, x: shieldX - leftWidth,
    },
    {
      text: rightCardinal, x: shieldX + shieldWidth + cardinalGap,
    },
  ]
  const label = [route, leftCardinal, rightCardinal, ...places, '入口',
    distance && `${distance} ${footer.unit}`].filter(Boolean).join(' ')

  return <GbSvg width={width} height={height} label={label}>
    <g data-generated="entrance-preview-two-directions">
      <Board width={width} height={height} />
      <RouteSignNode
        code={route} kind={kind} provinceLabel={sign.rightRouteProvinceLabel}
        threeDigitDescend={sign.rightRouteThreeDigitDescend}
        x={shieldX * U} y={shieldY * U} width={shieldWidth * U} height={shieldHeight * U}
        fontChinese={fonts.han} fontLatin={fonts.latin}
      />
      {cardinals.map(({
        text, x,
      }) => text && <g key={x}>
        <Rect x={x} y={cardinalY} width={cardinalSize} height={cardinalSize} />
        <Han
          text={text} x={x + cardinalSize / 2} y={cardinalY + cardinalSize * 0.1}
          size={cardinalSize * 0.8} anchor="middle" font={fonts.han} fill={plate}
        />
      </g>)}
      <PlaceRow places={places} width={width} y={placeY} gap={gap} fonts={fonts} />
      <EntranceFooter width={width} y={placeY + 1} {...footer} />
    </g>
  </GbSvg>
}
