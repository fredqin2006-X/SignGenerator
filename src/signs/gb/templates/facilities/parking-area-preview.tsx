/**
 * 路76 停车区预告（9.5.7，图 299，E.243 a)–c)），h 为停车区地名字高。
 */
import {
  Board, Distance, GbSvg, Han, distanceWidth, hanWidth, useGbFonts,
} from '@/signs/gb/kit'
import type {
  SpecDefinition, SpecSignProps,
} from '@/signs/gb/types'
import {
  useSignColors,
} from '@/signs/shared/sign-colors'

import {
  AREA_GAP, AREA_HEIGHT, AREA_MARGIN, AreaArrow, UpperPanel,
  areaDirectionField, areaModeField, distanceUnitOptions, formatDistance,
} from './_shared'
import {
  CafeIcon, ParkingIcon,
} from './icons'

import type {
  AreaDirection, AreaMode,
} from './_shared'

// E.243 a)–b) 上横链 6.1h，采用总长 6h，3.7h 符号区保持居中。
const PREVIEW_WIDTH = 6
const ENTRANCE_WIDTH = 4.6
const ICON_WIDTH = 3.7
const LOWER_TOP = 3.3

interface Config extends Record<string, unknown> {
  name: string
  mode: AreaMode
  distance: number
  unit: 'km' | 'm'
  direction: AreaDirection
  cafe: boolean
}

function ParkingAreaPreviewSign({
  config,
}: SpecSignProps<Config>) {
  const fonts = useGbFonts()
  const colors = useSignColors()
  const entrance = config.mode === 'entrance'
  const isDistance = config.mode === 'distance'
  const value = formatDistance(config.distance)
  const titleWidth = hanWidth(config.name, 1, AREA_GAP)
  const trailingWidth = isDistance ? distanceWidth(fonts.latin, value, config.unit) : 1.4
  // E.243：距顶 0.6h 的符号高 1.7h，下部汉字距顶 3.3h；长地名按表 6 加宽。
  const width = entrance
    ? Math.max(ENTRANCE_WIDTH, titleWidth + 2 * AREA_MARGIN)
    : Math.max(PREVIEW_WIDTH, titleWidth + trailingWidth + 2 * AREA_MARGIN + 0.4)
  const label = `${config.name}停车区${isDistance ? ` ${value} ${config.unit}` : ''}`
  return <GbSvg width={width} height={AREA_HEIGHT} label={label}>
    <Board width={width} height={AREA_HEIGHT} />
    {entrance ? <>
      <Han text={config.name} x={width / 2} y={0.6} gap={AREA_GAP} anchor="middle" font={fonts.han} />
      <Han text="停车区" x={width / 2} y={2} gap={AREA_GAP} anchor="middle" font={fonts.han} />
      <AreaArrow center={width / 2} top={3.4} direction={config.direction} />
    </> : <>
      <UpperPanel width={width} bottom={2.8} fill={colors.text} />
      <ParkingIcon
        x={width / 2 - (config.cafe ? ICON_WIDTH / 2 : 0.85)}
        y={0.6} size={1.7} fill={colors.plate}
      />
      {config.cafe && <CafeIcon x={width / 2 - 0.25} y={0.57} size={2.1} fill={colors.plate} />}
      <Han text={config.name} x={AREA_MARGIN} y={LOWER_TOP} gap={AREA_GAP} font={fonts.han} />
      {isDistance
        ? <Distance value={value} unit={config.unit} x={width - AREA_MARGIN} y={LOWER_TOP} anchor="end" font={fonts.latin} />
        : <AreaArrow center={width - 1.5} top={LOWER_TOP} direction={config.direction} />}
    </>}
  </GbSvg>
}

export const parkingAreaPreview: SpecDefinition<Config> = {
  template: 'gb-parking-area-preview',
  label: '停车区预告',
  category: 'facilities',
  gb: {
    code: '路76', figure: '图299 a)–c)', drawing: 'E.243 a)–c)', clause: '9.5.7',
  },
  keywords: ['停车', '停车区', '停车区入口'],
  plate: 'green',
  defaults: {
    name: '浪网', mode: 'distance', distance: 1, unit: 'km', direction: 'up-right', cafe: true,
  },
  fields: [
    areaModeField,
    {
      type: 'text',
      key: 'name',
      label: '停车区名称',
      max: 12,
    },
    {
      type: 'number',
      key: 'distance',
      label: '预告距离',
      min: 0.1,
      max: 9999,
      step: 0.1,
      when: config => config.mode === 'distance',
    },
    {
      type: 'segmented',
      key: 'unit',
      label: '距离单位',
      options: distanceUnitOptions,
      when: config => config.mode === 'distance',
    },
    areaDirectionField,
    {
      type: 'toggle',
      key: 'cafe',
      label: '餐饮图标',
      when: config => config.mode !== 'entrance',
    },
  ],
  Render: ParkingAreaPreviewSign,
  filenamePart: config => config.name,
}
