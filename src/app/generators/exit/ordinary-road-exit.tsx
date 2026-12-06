import type {
  Sign,
} from '@/lib/types'

import {
  Board, GbSvg, U, hanWidth, useGbFonts,
} from '../../gb/kit'
import {
  cleanEntranceArrowDirection, cleanExitText, routeSignWidth,
} from '../generator'
import {
  RoadNameBand, SIDE_INSET,
} from './_gb-shared'
import {
  ExitDirectionArrow,
} from './right-exit-arrow'
import {
  RouteSignNode,
} from '../sign/route-sign'

export function OrdinaryRoadExitSign({
  sign,
}: { sign: Sign }) {
  const fonts = useGbFonts()
  const textMode = sign.ordinaryExitContentMode === 'text'
  const urban = sign.kind === 'urban-expressway' || sign.kind === 'urban-road'
  const code = urban ? sign.urbanRoadName : sign.code
  const name = cleanExitText(sign.exitName, '宝杨路', 12)
  const direction = cleanEntranceArrowDirection(sign.entranceArrowDirection)
  // 无对应制作图例。沿用 E.211 的 6.2h × 5.6h 主牌、顶部信息区和 1h 箭头框。
  // 编号模式保留独立编号牌，按 E.209 推定 1.5h 高；旧模板没有第二行地名。
  const shieldHeight = 1.5
  const shieldWidth = routeSignWidth(code, shieldHeight, sign.kind)
  const width = Math.max(6.2, 2 * SIDE_INSET + (textMode ? hanWidth(name, 1, 0.2) : shieldWidth))
  const height = 5.6

  return <GbSvg width={width} height={height} label={`${textMode ? name : code} 普通道路出口`}>
    <g data-generated="ordinary-road-exit">
      <Board width={width} height={height} />
      {textMode ? <RoadNameBand name={name} width={width} gap={0.2} fonts={fonts} />
        : <RouteSignNode
          code={code} kind={sign.kind} provinceLabel={sign.provinceLabel}
          threeDigitDescend={sign.threeDigitDescend}
          x={(width - shieldWidth) * U / 2} y={0.6 * U}
          width={shieldWidth * U} height={shieldHeight * U}
          fontChinese={fonts.han} fontLatin={fonts.latin}
        />}
      <ExitDirectionArrow
        direction={direction} x={width * U / 2} y={(height - SIDE_INSET - 0.5) * U}
        scale={direction === 'front' ? 2 / 1.28 : 2}
      />
    </g>
  </GbSvg>
}
