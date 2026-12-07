/**
 * 路75 服务区预告（9.5.6，图 298，E.242 a)–c)），h 为服务区地名字高。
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
  ChargingIcon, DiningIcon, FuelIcon, LodgingIcon, ParkingIcon, RepairIcon, RestroomIcon,
} from './icons'

import type {
  AreaDirection, AreaMode,
} from './_shared'

// E.242 a) 底链少标 0.2h，采用印刷总长 7h；c) 入口图例印刷总长 4.6h。
const PREVIEW_WIDTH = 7
const ENTRANCE_WIDTH = 4.6
const ICON_TOP = 0.6
const ICON_SIZE = 1.7
const ICON_PITCH = 1.4
const LOWER_TOP = 3.3

const FACILITIES = [
  {
    key: 'parking', label: '停车', Icon: ParkingIcon,
  },
  {
    key: 'fuel', label: '加油', Icon: FuelIcon,
  },
  {
    key: 'repair', label: '维修', Icon: RepairIcon,
  },
  {
    key: 'dining', label: '餐饮', Icon: DiningIcon,
  },
  {
    key: 'lodging', label: '住宿', Icon: LodgingIcon,
  },
  {
    key: 'charging', label: '充电', Icon: ChargingIcon,
  },
  {
    key: 'restroom', label: '卫生间', Icon: RestroomIcon,
  },
] as const

type FacilityKey = typeof FACILITIES[number]['key']

type Config = Record<string, unknown> & Record<FacilityKey, boolean> & {
  name: string
  mode: AreaMode
  distance: number
  unit: 'km' | 'm'
  direction: AreaDirection
}

function ServiceAreaPreviewSign({
  config,
}: SpecSignProps<Config>) {
  const fonts = useGbFonts()
  const colors = useSignColors()
  const entrance = config.mode === 'entrance'
  const isDistance = config.mode === 'distance'
  const value = formatDistance(config.distance)
  const titleWidth = hanWidth(config.name, 1, AREA_GAP)
  const icons = FACILITIES.filter(({
    key,
  }) => config[key])
  const wideIcons = config.charging || config.restroom || config.dining && config.lodging
  const pitch = icons.length > 4 || wideIcons ? 1.85 : ICON_PITCH
  const iconsWidth = ICON_SIZE + Math.max(0, icons.length - 1) * pitch
  const trailingWidth = isDistance ? distanceWidth(fonts.latin, value, config.unit) : 1
  // E.242 a)–b)：符号区 1.7h、下方字格顶距 3.3h；长地名及额外图标按表 6 加宽。
  const contentWidth = Math.max(iconsWidth, titleWidth + trailingWidth + 0.4)
  const width = entrance
    ? Math.max(ENTRANCE_WIDTH, titleWidth + 2 * AREA_MARGIN)
    : Math.max(PREVIEW_WIDTH, contentWidth + 2 * AREA_MARGIN)
  const label = `${config.name}服务区${isDistance ? ` ${value} ${config.unit}` : ''}`
  return <GbSvg width={width} height={AREA_HEIGHT} label={label}>
    <Board width={width} height={AREA_HEIGHT} />
    {entrance ? <>
      <Han text={config.name} x={width / 2} y={0.6} gap={AREA_GAP} anchor="middle" font={fonts.han} />
      <Han text="服务区" x={width / 2} y={2} gap={AREA_GAP} anchor="middle" font={fonts.han} />
      <AreaArrow center={width / 2} top={3.4} direction={config.direction} />
    </> : <>
      <UpperPanel width={width} bottom={2.8} fill={colors.text} />
      {icons.map(({
        key, Icon,
      }, index) => <Icon
        key={key} x={(width - iconsWidth) / 2 + index * pitch} y={ICON_TOP}
        size={ICON_SIZE} fill={colors.plate}
      />)}
      <Han text={config.name} x={AREA_MARGIN} y={LOWER_TOP} gap={AREA_GAP} font={fonts.han} />
      {isDistance
        ? <Distance
          value={value} unit={config.unit} x={width - AREA_MARGIN} y={LOWER_TOP} anchor="end" font={fonts.latin}
        />
        : <AreaArrow
          center={width - AREA_MARGIN - 0.5} top={LOWER_TOP} direction={config.direction}
        />}
    </>}
  </GbSvg>
}

export const serviceAreaPreview: SpecDefinition<Config> = {
  template: 'gb-service-area-preview',
  label: '服务区预告',
  category: 'facilities',
  gb: {
    code: '路75', figure: '图298 a)–h)', drawing: 'E.242 a)–c)', clause: '9.5.6',
  },
  keywords: ['服务区', '休息区', '加油', '充电', '住宿'],
  plate: 'green',
  defaults: {
    name: '天目湖', mode: 'distance', distance: 2, unit: 'km', direction: 'up-right',
    parking: true, fuel: true, repair: true, dining: true,
    lodging: false, charging: false, restroom: false,
  },
  fields: [
    areaModeField,
    {
      type: 'text',
      key: 'name',
      label: '服务区名称',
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
      type: 'group',
      label: '设施图标',
      when: config => config.mode !== 'entrance',
      fields: FACILITIES.map(({
        key, label,
      }) => ({
        type: 'toggle', key, label,
      })),
    },
  ],
  Render: ServiceAreaPreviewSign,
  filenamePart: config => config.name,
}
