import type {
  Sign,
} from '@/lib/types'
import {
  FRAME_INSET, GbArrow, Han, Latin, Poly, Rect, U, hanWidth, latinWidth, type GbFonts,
} from '@/signs/gb/kit'
import {
  useSignColors,
} from '@/signs/shared/sign-colors'

export const SIDE_INSET = FRAME_INSET + 0.4
const PLACE_GAP = 0.6

export function placeRowWidth(places: string[], gap: number) {
  return places.reduce((width, place) => width + hanWidth(place, 1, gap), 0)
    + (places.length === 2 ? PLACE_GAP : 0)
}

export function PlaceRow({
  places, width, y, gap, fonts,
}: { places: string[]; width: number; y: number; gap: number; fonts: GbFonts }) {
  const x = (width - placeRowWidth(places, gap)) / 2
  return <>
    <Han text={places[0]} x={x} y={y} gap={gap} font={fonts.han} />
    {places[1] && <Han
      text={places[1]} x={x + hanWidth(places[0], 1, gap) + PLACE_GAP}
      y={y} gap={gap} font={fonts.han}
    />}
  </>
}

// E.196 / E.210 / E.211：顶带接白边框外沿，字格顶 0.6h，白带下沿 2.1h。
export function RoadNameBand({
  name, width, gap, direction, fonts,
}: { name: string; width: number; gap: number; direction?: string; fonts: GbFonts }) {
  const {
    plate, border,
  } = useSignColors()
  const nameWidth = hanWidth(name, 1, gap)
  const x = (width - nameWidth - (direction ? 1.2 : 0)) / 2
  return <>
    <Rect x={0.1} y={0.1} width={width - 0.2} height={2} radius={0.3} fill={border} />
    <Rect x={0.1} y={0.4} width={width - 0.2} height={1.7} fill={border} />
    <Han text={name} x={x} y={0.6} gap={gap} fill={plate} font={fonts.han} />
    {direction && <>
      <Rect x={x + nameWidth + 0.2} y={0.6} width={1} height={1} fill={plate} />
      <Han
        text={direction} x={x + nameWidth + 0.7} y={0.7} size={0.8}
        anchor="middle" fill={border} font={fonts.han}
      />
    </>}
  </>
}

type EntranceFooterProps = {
  direction: Sign['entranceArrowDirection']
  distance: string
  unit: Sign['entranceDistanceUnit']
  fonts: GbFonts
}

function entranceDistanceLayout(distance: string, unit: string, fonts: GbFonts) {
  // E.194a / E.196a：500 占 1.7h 横格，m 宽 0.4h；按字格校准横向字宽。
  const reference = {
    reference: 'km',
  }
  const numberScale = 1.7 / latinWidth(fonts.latin, '500')
  const unitScale = 0.4 / latinWidth(fonts.latin, 'm', 0.5, reference)
  return {
    numberScale,
    unitScale,
    numberWidth: numberScale * latinWidth(fonts.latin, distance),
    unitWidth: unitScale * latinWidth(fonts.latin, unit, 0.5, reference),
  }
}

export function entranceFooterWidth({
  direction, distance, unit, fonts,
}: EntranceFooterProps) {
  if (direction !== 'front') { return 4.8 }
  const {
    numberWidth, unitWidth,
  } = entranceDistanceLayout(distance, unit, fonts)
  return 1.5 + (distance ? 0.2 + numberWidth + 0.1 + unitWidth : 0) + 0.3 + 1
}

// E.194–E.196：底行以地名字格下沿为起点，入口字高 0.7h。
export function EntranceFooter({
  width, y, direction, distance, unit, fonts,
}: EntranceFooterProps & { width: number; y: number }) {
  const rowWidth = entranceFooterWidth({
    direction, distance, unit, fonts,
  })
  const x = (width - rowWidth) / 2
  if (direction === 'front') {
    const {
      numberScale, unitScale, numberWidth,
    } = entranceDistanceLayout(distance, unit, fonts)
    const tipX = x + rowWidth - 0.5
    const tipY = y + 0.3
    return <>
      <Han text="入口" x={x} y={y + 0.5} size={0.7} font={fonts.han} />
      {distance && <>
        <g transform={`translate(${(x + 1.7) * U} 0) scale(${numberScale} 1)`}>
          <Latin text={distance} x={0} y={y + 0.4} font={fonts.latin} />
        </g>
        <g transform={`translate(${(x + 1.8 + numberWidth) * U} 0) scale(${unitScale} 1)`}>
          <Latin text={unit} x={0} y={y + 0.9} size={0.5} reference="km" font={fonts.latin} />
        </g>
      </>}
      {/* E.194a、E.196a 的直行箭头宽 1h、高 1.2h，杆宽 0.4h。 */}
      <Poly points={[
        [tipX, tipY], [tipX + 0.5, tipY + 0.54], [tipX + 0.5, tipY + 0.92],
        [tipX + 0.2, tipY + 0.62], [tipX + 0.2, tipY + 1.2], [tipX - 0.2, tipY + 1.2],
        [tipX - 0.2, tipY + 0.62], [tipX - 0.5, tipY + 0.92], [tipX - 0.5, tipY + 0.54],
      ]} />
    </>
  }
  const left = direction === 'left'
  return <>
    <Han text="入口" x={left ? x : x + 3.3} y={y + 0.5} size={0.7} font={fonts.han} />
    <GbArrow
      x={left ? x + 2.3 : x + 2.5} y={y + 0.9} a={1} direction={direction} shaft={1.5}
    />
  </>
}
