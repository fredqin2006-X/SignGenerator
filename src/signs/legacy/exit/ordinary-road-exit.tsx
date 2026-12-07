import type {
  Sign,
} from '@/lib/types'
import {
  Board, Distance, GbSvg, U, distanceWidth, hanWidth, useGbFonts,
} from '@/signs/gb/kit'
import {
  cleanEntranceArrowDirection, cleanExitDistance, cleanExitDistanceUnit, cleanExitText,
  routeSignWidth,
} from '@/signs/render'
import {
  RouteSignNode,
} from '@/signs/shared/route-signs/route-sign'

import {
  RoadNameBand, SIDE_INSET,
} from './_gb-shared'
import {
  ExitDirectionArrow,
} from './right-exit-arrow'

// 无对应制作图例，按路44/45（E.210、E.211）的竖向尺寸链去掉地名行：
// 顶部信息区止于 2.1h，下留 0.4h 为 1h 高的距离 / 箭头行，再留 0.6h 到外缘，共 4.1h。
const ROW_TOP = 2.5
const HEIGHT = ROW_TOP + 1 + SIDE_INSET
// 编号模式的独立编号牌按 E.209 推定 1.5h 高，顶边与路名字格同为 0.6h。
const SHIELD_TOP = 0.6
const SHIELD_HEIGHT = 1.5
// 文字、编号牌、底行到外缘的最小留白（推定），以及距离与箭头的间距（E.210 底行）。
const EDGE = 0.8
const ROW_GAP = 0.6
const ARROW_BOX = 1

export function OrdinaryRoadExitSign({
  sign,
}: { sign: Sign }) {
  const fonts = useGbFonts()
  const textMode = sign.ordinaryExitContentMode === 'text'
  const urban = sign.kind === 'urban-expressway' || sign.kind === 'urban-road'
  const code = urban ? sign.urbanRoadName : sign.code
  const name = cleanExitText(sign.exitName, '宝杨路', 12)
  const direction = cleanEntranceArrowDirection(sign.entranceArrowDirection)
  const distance = sign.entranceDistanceVisible ? cleanExitDistance(sign.exitDistance).trim() : ''
  const unit = cleanExitDistanceUnit(sign.exitDistanceUnit)
  const shieldWidth = routeSignWidth(code, SHIELD_HEIGHT, sign.kind)
  const topWidth = textMode ? hanWidth(name, 1, 0.2) : shieldWidth
  const distanceSize = distanceWidth(fonts.latin, distance, unit)
  const rowWidth = distance ? distanceSize + ROW_GAP + ARROW_BOX : ARROW_BOX
  const width = Math.max(4.4, topWidth + 2 * EDGE, rowWidth + 2 * EDGE)
  // 与 E.210 相同：左出口箭头在左、距离在右；右出口和直行时距离在左、箭头在右。整行居中。
  const rowLeft = (width - rowWidth) / 2
  const arrowFirst = direction === 'left'
  const arrowCenter = !distance
    ? width / 2
    : arrowFirst ? rowLeft + ARROW_BOX / 2 : rowLeft + rowWidth - ARROW_BOX / 2
  const distanceX = arrowFirst ? rowLeft + ARROW_BOX + ROW_GAP : rowLeft
  const label = [textMode ? name : code, distance && `${distance} ${unit}`, '普通道路出口']
    .filter(Boolean).join(' ')

  return <GbSvg width={width} height={HEIGHT} label={label}>
    <g data-generated="ordinary-road-exit">
      <Board width={width} height={HEIGHT} />
      {textMode ? <RoadNameBand name={name} width={width} gap={0.2} fonts={fonts} />
        : <RouteSignNode
          code={code} kind={sign.kind} provinceLabel={sign.provinceLabel}
          threeDigitDescend={sign.threeDigitDescend}
          x={(width - shieldWidth) * U / 2} y={SHIELD_TOP * U}
          width={shieldWidth * U} height={SHIELD_HEIGHT * U}
          fontChinese={fonts.han} fontLatin={fonts.latin}
        />}
      <Distance value={distance} unit={unit} x={distanceX} y={ROW_TOP} font={fonts.latin} />
      <ExitDirectionArrow
        direction={direction} x={arrowCenter * U} y={(ROW_TOP + 0.5) * U}
        scale={direction === 'front' ? 2 / 1.28 : 2}
      />
    </g>
  </GbSvg>
}
