import {
  specDefinitions,
} from '@/signs/gb/registry'
import type {
  SpecCategory,
} from '@/signs/gb/types'

import type {
  Sign, SignTemplate,
} from './types'

export interface CategoryInfo {
  id: SpecCategory
  label: string
  /** 旧版网址 /signs、/free-mode 等，现在作为分类筛选的入口保留。 */
  route: string
}

/** 模板分类，顺序即模板库和“我的标志”筛选里的顺序。 */
export const CATEGORIES: readonly CategoryInfo[] = [
  {
    id: 'names', label: '道路名称', route: 'signs',
  },
  {
    id: 'intersection', label: '交叉路口', route: 'intersection-guidance',
  },
  {
    id: 'distance', label: '地点与距离', route: 'destination-distance',
  },
  {
    id: 'interchange', label: '立交枢纽', route: 'interchange-guidance',
  },
  {
    id: 'entrance-exit', label: '出入口', route: 'entrance-exit-guidance',
  },
  {
    id: 'route-markers', label: '起终点与里程', route: 'route-markers',
  },
  {
    id: 'facilities', label: '服务设施', route: 'facilities',
  },
  {
    id: 'free', label: '自由排版', route: 'free-mode',
  },
]

export interface CatalogEntry {
  template: SignTemplate
  label: string
  category: SpecCategory
  /** 对应的国标编号，如“路52”；没有直接对应的写最接近的条目。 */
  gb?: string
  /** 国标没有直接对应的图例，gb 是按其规则绘制的最接近条目。 */
  approximate?: boolean
  /** 已并入另一个模板：不再出现在模板库里，已有的标志照常显示和编辑。 */
  mergedInto?: SignTemplate
  /** 搜索用的别名。 */
  keywords: readonly string[]
}

/** 旧版模板（配置存在 Sign 的各个字段里，由专用编辑面板编辑）。 */
const LEGACY_ENTRIES: readonly CatalogEntry[] = [
  {
    template: 'expressway', label: '高速公路编号牌', category: 'names', gb: '路36',
    keywords: ['命名编号', '国家高速', '省级高速', '编号牌', 'G', 'S'],
  },
  {
    template: 'ordinary-road', label: '普通公路编号牌', category: 'names', gb: '路5',
    keywords: ['道路编号', '国道', '省道', '县道', '乡道'],
  },
  {
    template: 'urban-road-name', label: '城市道路路名牌', category: 'names', gb: '路6',
    keywords: ['路名', '道路名称方向', '路7', '六边形'],
  },
  {
    template: 'urban-expressway-road-name', label: '无编号快速路路名', category: 'names', gb: '路37',
    keywords: ['城市快速路', '路名'],
  },
  {
    template: 'intersection-guidance', label: '交叉路口预告（图形式）', category: 'intersection', gb: '路1',
    keywords: ['交叉路口', 'T 形', '丁字路口', '图形式'],
  },
  {
    template: 'crossroads-guidance', label: '十字路口预告（图形式）', category: 'intersection', gb: '路1',
    keywords: ['十字', '交叉路口', '图形式'],
  },
  {
    template: 'roundabout-guidance', label: '环岛预告（图形式）', category: 'intersection', gb: '路2',
    keywords: ['环岛', '环形交叉'],
  },
  {
    template: 'destination-distance', label: '地点距离', category: 'distance', gb: '路8',
    keywords: ['地点距离', '路38', '公里'],
  },
  {
    // 国标没有完全对应的图例，按路35（带编号、方向信息的地点、方向）的规则绘制。
    template: 'direction-guidance', label: '分向指路标志', category: 'interchange', gb: '路35', approximate: true,
    keywords: ['分向', '方位', '编号牌'],
  },
  {
    template: 'dual-direction-exit-preview', label: '枢纽出口方向（两个方向）', category: 'interchange', gb: '路47',
    keywords: ['双向', '枢纽', '出口方向', '两个方向'],
  },
  {
    template: 'road-fork-preview', label: '道路分岔预告', category: 'interchange', gb: '路49',
    keywords: ['分岔', '分流'],
  },
  {
    template: 'dual-exit-interchange-preview', label: '双出口枢纽出口预告', category: 'interchange', gb: '路50',
    keywords: ['双出口', '枢纽'],
  },
  {
    template: 'two-lane-interchange-exit', label: '2 车道匝道枢纽出口方向', category: 'interchange', gb: '路51',
    keywords: ['两车道', '2车道', '匝道'],
  },
  {
    template: 'standard-exit-sign', label: '出口方向（出口后道路有编号）', category: 'entrance-exit', gb: '路43',
    mergedInto: 'gb-exit-preview',
    keywords: ['出口方向', '出口编号', '互通', '路47', '枢纽'],
  },
  {
    // 国标没有完全对应的图例，按路45（出口后道路无编号的出口方向）的规则绘制，底色可选。
    template: 'ordinary-road-exit', label: '普通道路出口预告 / 出口方向', category: 'entrance-exit', gb: '路45', approximate: true,
    keywords: ['出口方向', '出口预告', '普通道路出口', '路名', '距离'],
  },
  {
    template: 'urban-expressway-exit-preview', label: '无编号快速路出口预告', category: 'entrance-exit', gb: '路44',
    mergedInto: 'gb-exit-preview-unnumbered',
    keywords: ['城市快速路', '出口预告', '无编号', '路45'],
  },
  {
    template: 'entrance-preview-two-directions', label: '入口预告（进入后 2 个方向）', category: 'entrance-exit', gb: '路29',
    keywords: ['入口预告', '两个方向'],
  },
  {
    template: 'urban-expressway-entrance-preview', label: '无编号快速路入口预告', category: 'entrance-exit', gb: '路31',
    keywords: ['城市快速路', '入口预告', '无编号'],
  },
  {
    template: 'free-mode', label: '自由排版', category: 'free',
    keywords: ['自定义', '自由', '文字', '箭头'],
  },
]

let cachedCatalog: CatalogEntry[] | null = null

/** 全部模板：旧版 + signs/gb/templates 下的新模板，按分类排好。 */
export function catalog(): CatalogEntry[] {
  if (cachedCatalog) {return cachedCatalog}
  const spec: CatalogEntry[] = specDefinitions().map(definition => ({
    template: definition.template,
    label: definition.label,
    category: definition.category,
    gb: definition.gb.code,
    keywords: [
      ...definition.keywords ?? [],
      definition.gb.figure ?? '',
      definition.gb.drawing ?? '',
    ].filter(Boolean),
  }))
  const order = new Map(CATEGORIES.map((category, index) => [category.id, index]))
  cachedCatalog = [...LEGACY_ENTRIES, ...spec]
    .map((entry, index) => ({
      entry, index,
    }))
    .sort((a, b) => (order.get(a.entry.category) ?? 99) - (order.get(b.entry.category) ?? 99)
      || gbNumber(a.entry.gb) - gbNumber(b.entry.gb)
      || a.index - b.index)
    .map(({
      entry,
    }) => entry)
  return cachedCatalog
}

function gbNumber(code: string | undefined) {
  const match = code?.match(/\d+/)
  return match ? Number(match[0]) : 999
}

/** 模板库里可新建的模板（去掉已合并的旧模板）。 */
export function pickableCatalog() {
  return catalog().filter(entry => !entry.mergedInto)
}

export function catalogEntry(template: SignTemplate) {
  return catalog().find(entry => entry.template === template)
}

export function categoryOf(template: SignTemplate): SpecCategory {
  return catalogEntry(template)?.category ?? 'free'
}

export function categoryLabel(id: SpecCategory) {
  return CATEGORIES.find(category => category.id === id)?.label ?? id
}

export function categoryForRoute(route: string | undefined) {
  return CATEGORIES.find(category => category.route === route)?.id
}

/** 搜索：名称、国标编号（“路52”或“52”）、别名、分类名都能命中，空格分隔的多个词须全部命中。 */
export function matchesQuery(entry: CatalogEntry, query: string) {
  const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean)
  if (words.length === 0) {return true}
  const haystack = [
    entry.label,
    entry.gb ?? '',
    entry.gb?.replace('路', '') ?? '',
    entry.template,
    categoryLabel(entry.category),
    ...entry.keywords,
  ].join(' ').toLowerCase()
  return words.every(word => haystack.includes(word))
}

/** 某条标志在“我的标志”里能否被搜到：标志名 + 模板信息。 */
export function signMatchesQuery(sign: Sign, query: string) {
  if (!query.trim()) {return true}
  const entry = catalogEntry(sign.template)
  const text = `${sign.name} ${sign.code} ${sign.urbanRoadName}`.toLowerCase()
  return query.trim().toLowerCase().split(/\s+/).every(word => text.includes(word))
    || (entry ? matchesQuery(entry, query) : false)
}
