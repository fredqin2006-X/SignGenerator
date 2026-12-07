import type {
  Sign,
} from '@/lib/types'
import {
  Board, EXPRESSWAY_SHIELD_HEIGHT, GbSvg, U, useGbFonts,
} from '@/signs/gb/kit'
import {
  cleanEntranceArrowDirection, cleanExitRoute, routeSignWidth,
} from '@/signs/render'
import {
  RouteSignNode,
} from '@/signs/shared/route-signs/route-sign'

import {
  PlaceRow, SIDE_INSET, placeRowWidth,
} from './_gb-shared'
import {
  NUMBERED_EXIT_HEIGHT, NUMBERED_EXIT_WIDTH, NumberedExitSignNode,
} from './numbered-exit'
import {
  ExitDirectionArrow,
} from './right-exit-arrow'

export function StandardExitSign({
  sign,
}: { sign: Sign }) {
  const fonts = useGbFonts()
  const kind = sign.rightRouteKind
  const route = kind === 'urban-road'
    ? sign.rightRoute
    : cleanExitRoute(sign.rightRoute, 'G15', kind)
  const ordinary = kind.startsWith('ordinary-')
  // E.209：普通道路编号牌高 1.5h、宽 2.8h。E.213a：高速编号牌高 100 cm。
  const shieldHeight = ordinary ? 1.5 : EXPRESSWAY_SHIELD_HEIGHT
  const naturalShieldWidth = routeSignWidth(route, shieldHeight, kind)
  const shieldWidth = ordinary ? 2.8 : naturalShieldWidth
  const direction = cleanEntranceArrowDirection(sign.entranceArrowDirection)
  const places = [sign.exitName, sign.exitDestination].filter(Boolean)
  const gap = 0.2
  // E.209 / E.213a：外宽 6.2h，双地名间隔 0.6h，按内容加宽。
  const width = Math.max(6.2, shieldWidth + 2 * SIDE_INSET,
    placeRowWidth(places, gap) + 2 * SIDE_INSET)
  const shieldY = 0.6
  const placeY = shieldY + shieldHeight + 0.4
  // E.209：链本身已含边框，合计 5.6h；E.213a 高度按竖链推定。
  const height = placeY + 1 + 0.5 + 1 + SIDE_INSET
  // E.207：235 × 100 cm，取主牌 h=60 cm；两牌间距按图 264 / 267 推定 0.1h。
  const badgeHeight = 100 / 60
  const boardY = badgeHeight + 0.1
  const badgeViewportWidth = badgeHeight * NUMBERED_EXIT_WIDTH / NUMBERED_EXIT_HEIGHT
  const left = direction === 'left'

  return <GbSvg
    width={width} height={boardY + height}
    label={`出口 ${sign.exitNumber} ${route} ${places.join(' ')} 国标出口标识`}
  >
    <g data-generated="standard-exit-sign">
      <NumberedExitSignNode
        exitNumber={sign.exitNumber} x={(left ? 0 : width - badgeViewportWidth) * U} y={0}
        width={badgeViewportWidth * U} exitLabel={left ? 'left-exit' : 'exit'}
        fontChinese={fonts.han} fontLatin={fonts.latin}
      />
      <g transform={`translate(0 ${boardY * U})`}>
        <Board width={width} height={height} />
        {/* 将独立普通道路编号牌的固有宽高比适配到 E.209 的 2.8h × 1.5h。 */}
        <g transform={`translate(${(width - shieldWidth) * U / 2} ${shieldY * U})`}
        >
          <g transform={ordinary ? `scale(${shieldWidth / naturalShieldWidth} 1)` : undefined}>
            <RouteSignNode
              code={route} kind={kind} provinceLabel={sign.rightRouteProvinceLabel}
              threeDigitDescend={sign.rightRouteThreeDigitDescend}
              width={naturalShieldWidth * U} height={shieldHeight * U}
              fontChinese={fonts.han} fontLatin={fonts.latin}
            />
          </g>
        </g>
        {!!places.length && <PlaceRow
          places={places} width={width} y={placeY} gap={gap} fonts={fonts}
        />}
        <ExitDirectionArrow
          direction={direction} x={width * U / 2} y={(placeY + 2) * U}
          scale={direction === 'front' ? 2 / 1.28 : 2}
        />
      </g>
    </g>
  </GbSvg>
}
