import type {
  CrossroadsItem, IntersectionItem, Sign,
} from '@/lib/types'
import {
  Board, Distance, GbSvg, Poly, Rect, U, distanceWidth, findRoute, useGbFonts, type GbFonts,
} from '@/signs/gb/kit'
import {
  CELL_GAP, CellText, ROW_GAP, Shield, cellTextWidth, measureStack,
} from '@/signs/shared/label-stack'
import {
  useSignColors,
} from '@/signs/shared/sign-colors'
import {
  BADGE_SIZE, CardinalBadge, FRAME_INNER,
} from '@/signs/shared/sign-frame'

// E.167 c)：横向箭头总宽 3h，竖向总高 2h，杆宽 0.4h，下端距外缘 0.5h。
const SIDE_REACH = 1.5
const UP_REACH = 1.2
const STUB = 0.8
const SIDE_GAP = 0.3
const SIDE_MARGIN = 0.8
const TOP_MARGIN = FRAME_INNER + 0.4
const BADGE_LIMIT = FRAME_INNER + BADGE_SIZE + 0.4

// E.167 d)：有中心路名时，借用 45° 六边形和燕尾，杆宽及伸出量随 d)。
const HEX_HALF_HEIGHT = 0.75
const CENTER_CELL = 0.7
const DISTANCE_CELL = 0.5
const HIGHLIGHT_PAD = 0.1

function readDistance(text: string, fonts: GbFonts) {
  const match = /^(\d+(?:\.\d+)?)(km|m|公里|米)?$/i.exec(text)
  const value = match?.[1] ?? ''
  const unit = (match?.[2] ?? '').toLowerCase().replace('公里', 'km').replace('米', 'm')
  const width = value
    ? distanceWidth(fonts.latin, value, unit, DISTANCE_CELL)
    : cellTextWidth(text, DISTANCE_CELL)
  return {
    text, value, unit, width,
  }
}

function DistanceLabel({
  label, x, y, fonts,
}: { label: ReturnType<typeof readDistance>; x: number; y: number; fonts: GbFonts }) {
  return label.value
    ? <Distance value={label.value} unit={label.unit} x={x} y={y}
      anchor="middle" size={DISTANCE_CELL} font={fonts.latin} />
    : <CellText text={label.text} x={(x - label.width / 2) * U} y={y * U}
      cell={DISTANCE_CELL * U} font={fonts.han} />
}

function measureItems(
  items: (IntersectionItem | CrossroadsItem)[], roadSignList: Sign[], fonts: GbFonts,
  vertical = false,
) {
  let offset = 0
  return items.flatMap((item) => {
    const route = item.type === 'road-sign' ? findRoute(roadSignList, item.roadSignId) : undefined
    const text = item.text.trim()
    if (!route && !text) { return [] }

    const row = route
      ? {
        key: item.id, type: 'shield' as const, sign: route,
      }
      : {
        key: item.id, type: 'text' as const, text,
      }
    const size = measureStack([row], 1, fonts.han)
    const upright = vertical && !route
    const pad = !route && 'highlighted' in item && item.highlighted ? HIGHLIGHT_PAD : 0
    const labelWidth = upright ? 1 : size.width
    const labelHeight = upright ? size.width : size.height
    const distance = readDistance('distance' in item ? item.distance : '', fonts)
    const width = Math.max(labelWidth + 2 * pad, distance.width)
    const height = labelHeight + 2 * pad + (distance.text ? ROW_GAP + DISTANCE_CELL : 0)
    const measured = {
      item, route, text, upright, labelWidth, labelHeight, pad, width, height, distance, offset,
    }
    offset += (vertical ? width : height) + ROW_GAP
    return [measured]
  })
}

function ItemLabel({
  label, x, y, roadSignList, fonts,
}: {
  label: ReturnType<typeof measureItems>[number]; x: number; y: number
  roadSignList: Sign[]; fonts: GbFonts
}) {
  const {
    text: ink, resolve,
  } = useSignColors()
  const {
    item, route, text, upright, labelWidth, labelHeight, pad, distance,
  } = label
  const left = x - labelWidth / 2
  return <g>
    {pad > 0 && <rect
      x={(left - pad) * U} y={(y + 0.025) * U}
      width={(labelWidth + 2 * pad) * U} height={(labelHeight + 2 * pad - 0.05) * U}
      fill={resolve('green')} stroke={ink} strokeWidth={0.05 * U}
    />}
    {route ? <Shield sign={route} roadSignList={roadSignList} x={left * U} y={y * U}
      width={labelWidth * U} height={labelHeight * U}
      fontChinese={fonts.han} fontLatin={fonts.latin} />
      : (upright ? Array.from(text) : [text]).map((line, index) => <CellText
        key={`${item.id}-${index}`} text={line} x={left * U}
        y={(y + pad + index * (1 + CELL_GAP)) * U} cell={U} font={fonts.han}
      />)}
    {distance.text && <DistanceLabel label={distance} x={x}
      y={y + labelHeight + 2 * pad + ROW_GAP} fonts={fonts} />}
  </g>
}

function Junction({
  name, half, fonts,
}: { name: string; half: number; fonts: GbFonts }) {
  const {
    text, plate,
  } = useSignColors()
  if (!name) {
    // E.167 c)：原图为齐杆尖头，内凹转角半径未标，按图推定为 0.2h。
    return <path transform={`scale(${U})`} fill={text}
      d="M0 -1.2L.2 -1V-.4Q.2 -.2 .4 -.2H1.3L1.5 0L1.3 .2H.4Q.2 .2 .2 .4V.8H-.2
        V.4Q-.2 .2 -.4 .2H-1.3L-1.5 0L-1.3 -.2H-.4Q-.2 -.2 -.2 -.4V-1Z" />
  }

  const hexagon = (height: number): [number, number][] => [
    [-half, -height], [half, -height], [half + height, 0],
    [half, height], [-half, height], [-half - height, 0],
  ]
  return <>
    <Rect x={-0.18} y={0} width={0.36} height={1.3} />
    {[[-90, half + 2.25], [0, 2.7], [90, half + 2.25]].map(([angle, reach]) => <g
      key={angle} transform={`rotate(${angle})`}
    >
      <Poly points={[
        [-0.18, 0], [-0.18, 0.68 - reach], [-0.6, 1.1 - reach], [-0.6, 0.6 - reach],
        [0, -reach], [0.6, 0.6 - reach], [0.6, 1.1 - reach], [0.18, 0.68 - reach], [0.18, 0],
      ]} />
    </g>)}
    <Poly points={hexagon(HEX_HALF_HEIGHT)} />
    <Poly points={hexagon(HEX_HALF_HEIGHT - 0.2)} fill={plate} />
    <CellText text={name} x={-cellTextWidth(name, CENTER_CELL) * U / 2}
      y={-CENTER_CELL * U / 2} cell={CENTER_CELL * U} font={fonts.han} />
  </>
}

export function CrossroadsGuidanceSign({
  sign, roadSignList,
}: { sign: Sign; roadSignList: Sign[] }) {
  const fonts = useGbFonts()
  const {
    centerRoad, cardinalDirection, directions, leftSideRoads, rightSideRoads,
    leftSideDistance, rightSideDistance,
  } = sign.crossroadsConfig
  const name = centerRoad.trim()
  const hexHalf = cellTextWidth(name, CENTER_CELL) / 2 + 0.2
  const sideReach = name ? hexHalf + HEX_HALF_HEIGHT + SIDE_REACH : SIDE_REACH
  const upReach = name ? 2.7 : UP_REACH
  const stub = name ? 1.3 : STUB
  const top = measureItems(directions.straight, roadSignList, fonts)
  const topHeight = top.length ? top[top.length - 1].offset + top[top.length - 1].height : 0
  const topWidth = Math.max(0, ...top.map(label => label.width))
  const sides = (['left', 'right'] as const).map((side, index) => {
    const labels = measureItems(directions[side], roadSignList, fonts)
    const roads = measureItems(index ? rightSideRoads : leftSideRoads, roadSignList, fonts, true)
    const distance = readDistance(index ? rightSideDistance : leftSideDistance, fonts)
    const lastRoad = roads[roads.length - 1]
    const roadWidth = lastRoad ? lastRoad.offset + lastRoad.width : 0
    const roadHeight = Math.max(0, ...roads.map(road => road.height))
    const width = Math.max(0, ...labels.map(label => label.width))
    const last = labels[labels.length - 1]
    return {
      labels, roads, distance, roadWidth, roadHeight, width,
      height: last ? last.offset + last.height : 0,
      laneWidth: Math.max(roadWidth, distance.width),
    }
  })

  // E.167 c)：左右字格中线高 3.7h（印刷的“21h”按总高反推为 2.1h）。
  // 紧凑编号牌按既有 2h 高度排入 5h 总高，推定上边留 0.3h、到箭头留 0.2h。
  const compactShield = !name && top.length === 1 && Boolean(top[0].route)
  const topGap = compactShield ? 0.2 : name ? 0.5 : 0.4
  const topMargin = compactShield ? 0.3 : TOP_MARGIN
  const axis = Math.max(
    name ? 0 : 3.7,
    topMargin + topHeight + (topHeight ? topGap : 0) + upReach,
    ...sides.map((side, index) => Math.max(side.height, side.roadHeight) / 2
      + (!index && cardinalDirection ? BADGE_LIMIT : TOP_MARGIN)),
  )
  const height = axis + Math.max(stub + (name ? 0.8 : 0.5),
    ...sides.map(side => Math.max(side.height / 2, side.roadHeight / 2
      + (side.distance.text ? ROW_GAP + DISTANCE_CELL : 0)) + SIDE_MARGIN))
  const [cx, rightWidth] = sides.map((side, index) => Math.max(
    topWidth / 2 + (!index && cardinalDirection ? BADGE_LIMIT : TOP_MARGIN),
    sideReach + SIDE_GAP + side.width + (side.laneWidth ? 0.4 + side.laneWidth : 0) + SIDE_MARGIN,
  ))
  const width = cx + rightWidth

  // E.167 c) 无边缘道路和距离。旧字段推定放在两侧独立区内，路名竖排，牌保持直立。
  return <GbSvg width={width} height={height} label={`${name || '未命名'}十字路口图形式指路标志`}>
    <Board width={width} height={height} />
    <CardinalBadge text={cardinalDirection} font={fonts.han} unit={U} />
    <g transform={`translate(${cx * U} ${axis * U})`}>
      <Junction name={name} half={hexHalf} fonts={fonts} />
    </g>
    {top.map(label => <ItemLabel key={label.item.id} label={label} x={cx}
      y={axis - upReach - topGap - topHeight + label.offset}
      roadSignList={roadSignList} fonts={fonts} />)}
    {sides.map((side, index) => {
      const direction = index ? 1 : -1
      const start = cx + direction * (sideReach + SIDE_GAP)
      const laneLeft = start + direction * (side.width + 0.4 + side.laneWidth / 2)
        - side.laneWidth / 2
      return <g key={direction}>
        {side.labels.map(label => <ItemLabel key={label.item.id} label={label}
          x={start + direction * label.width / 2} y={axis - side.height / 2 + label.offset}
          roadSignList={roadSignList} fonts={fonts} />)}
        {side.roads.map(road => <ItemLabel key={road.item.id} label={road}
          x={laneLeft + (side.laneWidth - side.roadWidth) / 2 + road.offset + road.width / 2}
          y={axis - road.height / 2} roadSignList={roadSignList} fonts={fonts} />)}
        {side.distance.text && <DistanceLabel label={side.distance}
          x={laneLeft + side.laneWidth / 2} y={axis + side.roadHeight / 2 + ROW_GAP}
          fonts={fonts} />}
      </g>
    })}
  </GbSvg>
}
