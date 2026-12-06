/**
 * 国标绘图工具包：按 GB 5768.2—2022 制作图例绘制指路标志用的基础图元。
 *
 * 约定：所有坐标、尺寸都以汉字字高 h 为单位传入，组件内部乘以 U 换成 viewBox 单位。
 * 一块标志的根元素用 <GbSvg>，版面外框用 <Board>，文字用 <Han>（汉字）和 <Latin>
 * （阿拉伯数字、字母），箭头用 <GbArrow>，编号牌用 <Shield>。
 */
import type {
  ReactNode,
} from 'react'

import type {
  Sign,
} from '@/lib/types'

import {
  useFont,
} from '../fonts/FontContext'
import {
  Shield as StackShield, shieldAspect,
} from '../generators/intersection/label-stack'
import {
  FRAME, SignFrame,
} from '../generators/intersection/sign-frame'
import {
  useSignColors,
} from '../generators/sign-colors'
import {
  Layout, OutlinedText, textLayout,
} from '../generators/svg-text'

import type {
  Font,
} from '@pdf-lib/fontkit'

/** viewBox units per h. */
export const U = 100

/** 衬边 + 白边框（图 3）：0.1h + 0.1h。 */
export const FRAME_INSET = FRAME.margin + FRAME.border

/** 表 6：字间隔 1/10h 以上；本工具包默认取 0.1h（制作图例另有标注时按图例）。 */
export const DEFAULT_HAN_GAP = 0.1

/** 汉字墨迹占字格的比例，与交叉路口模块一致。 */
const INK_SHARE = 0.97
const HAN_REFERENCE = '路'
const DIGIT_REFERENCE = '0123456789'

export function useGbFonts() {
  return {
    han: useFont('a'),
    latin: useFont('b'),
  }
}

export type GbFonts = ReturnType<typeof useGbFonts>
export type Anchor = 'start' | 'middle' | 'end'

const anchorOffset = (anchor: Anchor, width: number) =>
  anchor === 'middle' ? width / 2 : anchor === 'end' ? width : 0

// ---------------------------------------------------------------------------
// 根元素与外框

export function GbSvg({
  width, height, label, children,
}: { width: number; height: number; label: string; children: ReactNode }) {
  return <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox={`0 0 ${round(width * U)} ${round(height * U)}`}
    role="img"
    aria-label={label}
  >
    {children}
  </svg>
}

/** 指路标志版面：底色、衬边 0.1h、白边框 0.1h、圆角 0.4h / 0.3h / 0.2h（图 3）。 */
export function Board({
  width, height, x = 0, y = 0,
}: { width: number; height: number; x?: number; y?: number }) {
  return <g transform={x || y ? `translate(${x * U} ${y * U})` : undefined}>
    <SignFrame width={width * U} height={height * U} unit={U} />
  </g>
}

/** 无边框的纯色矩形（版面内的分区、反白块等）。 */
export function Rect({
  x, y, width, height, radius = 0, fill,
}: { x: number; y: number; width: number; height: number; radius?: number; fill?: string }) {
  const colors = useSignColors()
  return <rect
    x={x * U} y={y * U} width={width * U} height={height * U}
    rx={radius * U} fill={fill ?? colors.text}
  />
}

/** 白色分隔线（版面内的横线、竖线），宽度默认 0.1h。 */
export function Divider({
  x1, y1, x2, y2, width = 0.1, fill,
}: { x1: number; y1: number; x2: number; y2: number; width?: number; fill?: string }) {
  const colors = useSignColors()
  return <line
    x1={x1 * U} y1={y1 * U} x2={x2 * U} y2={y2 * U}
    stroke={fill ?? colors.text} strokeWidth={width * U}
  />
}

/** 任意折线多边形，点以 h 为单位。 */
export function Poly({
  points, fill,
}: { points: Array<[number, number]>; fill?: string }) {
  const colors = useSignColors()
  return <path d={polygonPath(points)} fill={fill ?? colors.text} />
}

export function polygonPath(points: Array<[number, number]>) {
  return points.map(([x, y], index) => `${index ? 'L' : 'M'}${round(x * U)} ${round(y * U)}`)
    .join('') + 'Z'
}

// ---------------------------------------------------------------------------
// 文字

/** 汉字一行的宽度（h）：n 个 size 宽的字格，加 n-1 个字间隔。 */
export function hanWidth(text: string, size = 1, gap = DEFAULT_HAN_GAP) {
  const count = Array.from(text).length
  return count ? count * size + (count - 1) * gap : 0
}

/**
 * 一行汉字。每个字占 size×size 的字格，字格之间 gap（h）。
 * (x, y) 是这一行左上角（anchor 为 middle / end 时是上边中点 / 右上角）。
 */
export function Han({
  text, x, y, size = 1, gap = DEFAULT_HAN_GAP, anchor = 'start', fill, font,
}: {
  text: string; x: number; y: number; size?: number; gap?: number; anchor?: Anchor
  fill?: string; font: Font
}) {
  const colors = useSignColors()
  const chars = Array.from(text)
  const left = x - anchorOffset(anchor, hanWidth(text, size, gap))
  const ink = size * INK_SHARE
  return <g aria-label={text}>
    {chars.map((char, index) => <OutlinedText
      key={`${index}-${char}`}
      font={font}
      text={char}
      // 宽字形可以占用两侧各半个字间隔，再不够才缩小。
      startX={(left + index * (size + gap) - gap / 2) * U}
      startY={(y + (size - ink) / 2) * U}
      width={(size + gap) * U}
      height={ink * U}
      fill={fill ?? colors.text}
      options={{
        align: 'center',
        scaleMode: 'reference',
        referenceText: HAN_REFERENCE,
      }}
    />)}
  </g>
}

interface LatinOptions {
  /** 字符之间额外的间距（h）。 */
  tracking?: number
  /** 以哪段文字的墨迹高度为 size，默认数字 0-9（大写字母同高）。 */
  reference?: string
}

/** 阿拉伯数字 / 字母一段的宽度（h）。 */
export function latinWidth(font: Font, text: string, size = 1, options: LatinOptions = {
}) {
  if (!text) { return 0 }
  const layout = textLayout(font, text, size * U, {
    scaleMode: 'reference',
    referenceText: options.reference ?? DIGIT_REFERENCE,
  })
  const count = layout.glyphs.length
  return layout.usedWidth / U + Math.max(0, count - 1) * (options.tracking ?? 0.06 * size)
}

/**
 * 阿拉伯数字、字母（表 4：数字字高 h，字母 1/3h～1/2h）。
 * (x, y) 是墨迹框左上角；size 是数字（或 reference 文字）墨迹高度。
 */
export function Latin({
  text, x, y, size = 1, anchor = 'start', fill, font, tracking, reference,
}: {
  text: string; x: number; y: number; size?: number; anchor?: Anchor; fill?: string
  font: Font
} & LatinOptions) {
  const colors = useSignColors()
  if (!text) { return null }
  const gap = tracking ?? 0.06 * size
  const layout = textLayout(font, text, size * U, {
    scaleMode: 'reference',
    referenceText: reference ?? DIGIT_REFERENCE,
  })
  const width = latinWidth(font, text, size, {
    tracking: gap, reference,
  })
  return <g aria-label={text}>
    <Layout
      layout={layout}
      startX={(x - anchorOffset(anchor, width)) * U}
      startY={y * U}
      gap={gap * U}
      keyPrefix={`latin-${text}`}
    >
      {fill ?? colors.text}
    </Layout>
  </g>
}

/** 「12 km」「500 m」这类距离：数字字高 size，单位字高 0.5·size，单位与数字底对齐。 */
export function distanceWidth(font: Font, value: string, unit: string, size = 1) {
  if (!value) { return 0 }
  return latinWidth(font, value, size)
    + (unit ? 0.15 * size + latinWidth(font, unit, size * 0.5, {
      reference: 'km',
    }) : 0)
}

export function Distance({
  value, unit, x, y, size = 1, anchor = 'start', font, fill,
}: {
  value: string; unit: string; x: number; y: number; size?: number; anchor?: Anchor
  font: Font; fill?: string
}) {
  if (!value) { return null }
  const width = distanceWidth(font, value, unit, size)
  const left = x - anchorOffset(anchor, width)
  const numberWidth = latinWidth(font, value, size)
  return <g>
    <Latin text={value} x={left} y={y} size={size} font={font} fill={fill} />
    {unit && <Latin
      text={unit} x={left + numberWidth + 0.15 * size} y={y + size * 0.5}
      size={size * 0.5} font={font} fill={fill} reference="km"
    />}
  </g>
}

// ---------------------------------------------------------------------------
// 箭头（图 E.166）

export type ArrowDirection =
  | 'up' | 'down' | 'left' | 'right' | 'up-left' | 'up-right' | 'down-left' | 'down-right'

const ARROW_ROTATION: Record<ArrowDirection, number> = {
  up: 0,
  'up-right': 45,
  right: 90,
  'down-right': 135,
  down: 180,
  'down-left': 225,
  left: 270,
  'up-left': 315,
}

/**
 * E.166 a)–c)：头部宽 1a、长 1a，尖角 81°；头部两侧竖直，倒刺后缘与前缘平行（向杆身内收成缺口）；
 * 杆宽 0.28a。返回指向上方、尖端在原点的轮廓点（单位 a），杆长 shaft（a，从头部底边算起）。
 */
export function arrowOutline(shaft: number): Array<[number, number]> {
  const shoulder = 0.5 / Math.tan(40.5 * Math.PI / 180) // ≈ 0.585a，尖端到头部外角
  const half = 0.14
  // 后缘从头部底角 (0.5, 1) 平行于前缘向内上方收到杆边。
  const notch = 1 - (0.5 - half) * shoulder / 0.5
  return [
    [0, 0],
    [0.5, shoulder],
    [0.5, 1],
    [half, notch],
    [half, 1 + shaft],
    [-half, 1 + shaft],
    [-half, notch],
    [-0.5, 1],
    [-0.5, shoulder],
  ]
}

/**
 * 标准箭头。(x, y) 是箭头尖端，a 是头部尺寸（h），shaft 是杆长（a 的倍数，E.166 取 0.2a～2a）。
 */
export function GbArrow({
  x, y, a, direction = 'up', shaft = 1, fill,
}: {
  x: number; y: number; a: number; direction?: ArrowDirection; shaft?: number; fill?: string
}) {
  const colors = useSignColors()
  const points = arrowOutline(shaft).map(([px, py]) => [px * a, py * a] as [number, number])
  return <path
    d={polygonPath(points)}
    transform={`translate(${round(x * U)} ${round(y * U)}) rotate(${ARROW_ROTATION[direction]})`}
    fill={fill ?? colors.text}
  />
}

/** 箭头从尖端到杆尾的总长（h）。 */
export const arrowLength = (a: number, shaft = 1) => a * (1 + shaft)

/**
 * E.166 d)：向下的 V 形箭头（车道指示），夹角 100°，总宽 1.4a，杆宽 0.28a。
 * (x, y) 是杆顶中点，stem 是 V 形以上的杆长（a，0～0.3a）。
 */
export function DownChevronArrow({
  x, y, a, stem = 0.3, fill,
}: { x: number; y: number; a: number; stem?: number; fill?: string }) {
  const colors = useSignColors()
  const half = 0.14
  const spread = 0.7
  const slope = Math.tan(50 * Math.PI / 180) // 边线与竖直方向成 50°
  const tip = stem + 1
  // 倒刺沿边线方向的厚度与杆宽相同（0.28a，垂直于边线量）。
  const thickness = 0.28 / Math.sin(50 * Math.PI / 180)
  const points: Array<[number, number]> = [
    [-half, 0],
    [half, 0],
    [half, tip - thickness - half / slope],
    [spread, tip - thickness - spread / slope],
    [spread, tip - spread / slope],
    [0, tip],
    [-spread, tip - spread / slope],
    [-spread, tip - thickness - spread / slope],
    [-half, tip - thickness - half / slope],
  ]
  return <path
    d={polygonPath(points.map(([px, py]) => [x + px * a, y + py * a]))}
    fill={fill ?? colors.text}
  />
}

// ---------------------------------------------------------------------------
// 编号牌

/** 编号牌宽高比（宽 / 高），按引用的道路名称标识计算。 */
export function shieldRatio(sign: Sign, font: Font) {
  return shieldAspect(sign, font)
}

/**
 * 引用道路名称标识工作区里的编号牌。(x, y) 是左上角（anchor 控制水平对齐），高度 height（h）。
 * 编号牌自带配色，不跟随外层底色。
 */
export function Shield({
  sign, roadSignList, x, y, height, anchor = 'start', fonts,
}: {
  sign: Sign; roadSignList: Sign[]; x: number; y: number; height: number; anchor?: Anchor
  fonts: GbFonts
}) {
  const width = height * shieldAspect(sign, fonts.han)
  return <StackShield
    sign={sign} roadSignList={roadSignList}
    x={(x - anchorOffset(anchor, width)) * U} y={y * U}
    width={width * U} height={height * U}
    fontChinese={fonts.han} fontLatin={fonts.latin}
  />
}

export const shieldWidth = (sign: Sign, height: number, fonts: GbFonts) =>
  height * shieldAspect(sign, fonts.han)

function round(value: number) {
  return Math.round(value * 100) / 100
}

/** 按 route 字段存的 id 找到引用的道路名称标识；找不到返回 undefined（生成器应跳过该编号牌）。 */
export function findRoute(roadSignList: Sign[], id: unknown) {
  return typeof id === 'string' && id ? roadSignList.find(sign => sign.id === id) : undefined
}

/**
 * 高速公路编号牌在指路标志中的高度（h）。表 C.1：设计速度 80～120 km/h 时编号牌高 100 cm；
 * 表 3：高速公路汉字字高取 60 cm，故 100 / 60 ≈ 1.67h。
 */
export const EXPRESSWAY_SHIELD_HEIGHT = 100 / 60
