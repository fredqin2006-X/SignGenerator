import {
  useSearchParams,
} from 'next/navigation'

import {
  isTemplateParam,
  parseInitialKind,
  restoreSign,
  createSign,
} from '@/lib/sign-model'
import type {
  Sign, SignTemplate,
} from '@/lib/types'

const WORKSPACE_STORAGE_KEY = 'expressway-sign-generator:workspace'
const WORKSPACE_STORAGE_VERSION = 1
const DEFAULT_DIRECTION_GUIDANCE_SIGN = {
  template: 'direction-guidance',
  name: '分向指路标志',
  exitNumber: '360',
  exitDistance: '2',
  exitName: '清远',
  exitDestination: '东莞 深圳',
  leftRoute: 'G78',
  rightRoute: 'G15',
  leftDirection: '东',
  rightDirection: '西',
} satisfies Partial<Sign>

const DEFAULT_ROAD_FORK_PREVIEW_SIGN = {
  template: 'road-fork-preview',
  name: '道路分岔预告',
  exitNumber: '360',
  exitDistance: '2',
  exitName: '清远',
  exitDestination: '东莞 深圳',
  leftRoute: 'G0421',
  rightRoute: 'G15',
  leftDirection: '北',
  rightDirection: '东',
} satisfies Partial<Sign>

const DEFAULT_TWO_LANE_SIGN = {
  ...DEFAULT_ROAD_FORK_PREVIEW_SIGN,
  template: 'two-lane-interchange-exit',
  name: '2车道立交枢纽出口',
  exitDestination: '广州',
} satisfies Partial<Sign>

const DEFAULT_DUAL_EXIT_INTERCHANGE_PREVIEW_SIGN = {
  template: 'dual-exit-interchange-preview',
  name: '双出口枢纽式互通立体交叉出口预告',
  exitDistance: '3',
  exitName: '永州',
  exitDestination: '广州',
  leftRoute: 'G55',
  rightRoute: 'G55',
} satisfies Partial<Sign>

const DEFAULT_DUAL_DIRECTION_EXIT_PREVIEW_SIGN = {
  template: 'dual-direction-exit-preview',
  name: '双向出口预告',
  exitNumber: '133',
  exitName: '汕头',
  exitDestination: '贺州',
  leftRoute: 'G78',
  rightRoute: 'G78',
  leftDirection: '东',
  rightDirection: '西',
} satisfies Partial<Sign>

const DEFAULT_ENTRANCE_PREVIEW_TWO_DIRECTIONS_SIGN = {
  template: 'entrance-preview-two-directions',
  name: '入口预告-2方向',
  exitDistance: '500',
  exitName: '汕头',
  exitDestination: '深圳',
  rightRoute: 'G15',
  entranceSecondDirectionEnabled: true,
  entranceCardinalDirection: '南',
  entranceLeftCardinalDirectionVisible: true,
  entranceLeftCardinalDirection: '西',
  entranceRightCardinalDirectionVisible: true,
  entranceRightCardinalDirection: '东',
  entranceArrowDirection: 'front',
} satisfies Partial<Sign>

// 出口方向（路43）和无编号快速路出口预告已并入国标出口预告模板，示例直接用新模板。
const DEFAULT_STANDARD_EXIT_SIGN = {
  template: 'gb-exit-preview',
  name: '出口方向',
  specConfig: {
    number: 50, side: 'right', route: 'initial-expressway-primary', places: '日照 济宁',
    distance: 'none',
  },
} satisfies Partial<Sign>

const DEFAULT_URBAN_EXPRESSWAY_EXIT_PREVIEW_SIGN = {
  template: 'gb-exit-preview-unnumbered',
  name: '无编号城市快速路出口预告',
  specConfig: {
    showNumber: false, side: 'right', roadName: '南北高架路', direction: '北',
    places: '共和新路立交', distance: '1km',
  },
} satisfies Partial<Sign>

const DEFAULT_URBAN_EXPRESSWAY_ENTRANCE_PREVIEW_SIGN = {
  template: 'urban-expressway-entrance-preview',
  name: '无编号城市快速路入口预告',
  urbanRoadName: '九水路',
  urbanDestination: '李沧',
  exitDestination: '崂山',
  exitDistance: '500',
} satisfies Partial<Sign>

export interface WorkspaceState {
  signs: Sign[]
  /** 没有标志时为空串。 */
  selectedId: string
}

interface SavedWorkspace extends WorkspaceState {
  version: typeof WORKSPACE_STORAGE_VERSION
}

export type LoadResult =
  | { status: 'empty' }
  | { status: 'ok'; workspace: WorkspaceState }
  /** 有数据但读不出来（版本不对或已损坏）。这时不要自动保存，免得把用户的数据覆盖掉。 */
  | { status: 'error'; raw: string; message: string }

/**
 * 第一次打开（本地没有任何数据）时的示例标志。网址参数 ?template=…&code=… 可以指定示例内容。
 * 返回工厂函数，只在真正需要时才创建。
 */
export function useInitialWorkspaceFactory() {
  const params = useSearchParams()
  return (): WorkspaceState => {
    const signs = withStarterSigns(createInitialSigns(params))
    return {
      signs,
      selectedId: signs[0].id,
    }
  }
}

export function loadSavedWorkspace(): LoadResult {
  if (typeof window === 'undefined') {return {
    status: 'empty',
  }}
  let raw: string | null
  try {
    raw = window.localStorage.getItem(WORKSPACE_STORAGE_KEY)
  } catch {
    // 隐私模式等环境下 localStorage 不可用，当作没有数据。
    return {
      status: 'empty',
    }
  }
  if (!raw) {return {
    status: 'empty',
  }}
  try {
    const workspace = parseWorkspace(JSON.parse(raw))
    return {
      status: 'ok',
      workspace,
    }
  } catch (error) {
    return {
      status: 'error',
      raw,
      message: error instanceof Error ? error.message : String(error),
    }
  }
}

/** 解析保存的或导入的工作区数据；不认识的格式抛出错误。 */
export function parseWorkspace(value: unknown): WorkspaceState {
  const parsed = value as Partial<SavedWorkspace> | null
  if (!parsed || typeof parsed !== 'object') {throw new Error('不是有效的工作区数据')}
  if (parsed.version !== WORKSPACE_STORAGE_VERSION) {throw new Error(`不支持的数据版本：${String(parsed.version)}`)}
  if (!Array.isArray(parsed.signs)) {throw new Error('缺少标志列表')}
  const signs = parsed.signs
    .map(restoreSign)
    .filter((sign): sign is Sign => Boolean(sign))
  const selectedId = typeof parsed.selectedId === 'string' && signs.some(sign => sign.id === parsed.selectedId)
    ? parsed.selectedId
    : signs[0]?.id ?? ''
  return {
    signs,
    selectedId,
  }
}

export function serializeWorkspace(workspace: WorkspaceState) {
  const saved: SavedWorkspace = {
    version: WORKSPACE_STORAGE_VERSION,
    ...workspace,
  }
  return JSON.stringify(saved)
}

export function saveWorkspace(workspace: WorkspaceState) {
  if (typeof window === 'undefined') {return}
  try {
    window.localStorage.setItem(WORKSPACE_STORAGE_KEY, serializeWorkspace(workspace))
  } catch {
    // localStorage may be unavailable in private or restricted browser contexts.
  }
}

/** 示例里补上各类专用编辑器的标志，让第一次打开就能看到它们。只在没有任何数据时用。 */
function withStarterSigns(signs: Sign[]) {
  const starters: SignTemplate[] = [
    'intersection-guidance',
    'crossroads-guidance',
    'roundabout-guidance',
    'destination-distance',
    'free-mode',
  ]
  return [
    ...signs,
    ...starters
      .filter(template => !signs.some(sign => sign.template === template))
      .map(template => createSign({
        template,
      })),
  ]
}

function createInitialSigns(params: Pick<URLSearchParams, 'get'>) {
  const requestedTemplate = params.get('template')
  const template: SignTemplate = isTemplateParam(requestedTemplate) ? requestedTemplate : requestedTemplate === 'exit-location' ? 'direction-guidance' : 'expressway'
  const code = params.get('code') ?? 'G15'
  const kind = parseInitialKind(params.get('kind'))
  const name = params.get('name') ?? '沈海高速'
  const exitNumber = params.get('exitNumber') ?? '360'
  const exitDistance = params.get('exitDistance') ?? '2'
  const exitName = params.get('exitName') ?? '清远'
  const exitDestinationParam = params.get('exitDestination')
  const roadForkExitDestination = exitDestinationParam ?? '东莞 深圳'
  const twoLaneExitDestination = exitDestinationParam ?? '广州'
  const dualExitDestination = exitDestinationParam ?? '广州'
  const leftRoute = params.get('leftRoute') ?? 'G0421'
  const rightRoute = params.get('rightRoute') ?? 'G15'
  const dualLeftRoute = params.get('leftRoute') ?? 'G55'
  const dualRightRoute = params.get('rightRoute') ?? 'G55'
  const leftDirection = params.get('leftDirection') ?? '北'
  const rightDirection = params.get('rightDirection') ?? '东'

  switch (template) {
    case 'direction-guidance': {
      return [
        createInitialSign('initial-direction-guidance', {
          template: 'direction-guidance',
          name: '分向指路标志',
          exitNumber,
          exitDistance,
          exitName,
          exitDestination: roadForkExitDestination,
          leftRoute: 'G78',
          rightRoute: 'G15',
          leftDirection: '东',
          rightDirection: '西',
        }),
        createInitialSign('initial-road-fork-preview', {
          template: 'road-fork-preview',
          name: '道路分岔预告',
          exitNumber,
          exitDistance,
          exitName,
          exitDestination: roadForkExitDestination,
          leftRoute,
          rightRoute,
          leftDirection,
          rightDirection,
        }),
        createInitialSign(
          'initial-entrance-preview-two-directions',
          DEFAULT_ENTRANCE_PREVIEW_TWO_DIRECTIONS_SIGN,
        ),
        createInitialSign('initial-standard-exit-sign', DEFAULT_STANDARD_EXIT_SIGN),
        createInitialSign('initial-two-lane-interchange-exit', {
          template: 'two-lane-interchange-exit',
          name: '2车道立交枢纽出口',
          exitNumber,
          exitDistance,
          exitName,
          exitDestination: twoLaneExitDestination,
          leftRoute,
          rightRoute,
          leftDirection,
          rightDirection,
        }),
        createInitialSign('initial-dual-exit-interchange-preview', {
          template: 'dual-exit-interchange-preview',
          name: '双出口枢纽式互通立体交叉出口预告',
          exitDistance: params.get('exitDistance') ?? '3',
          exitName: params.get('exitName') ?? '永州',
          exitDestination: dualExitDestination,
          leftRoute: dualLeftRoute,
          rightRoute: dualRightRoute,
        }),
        createInitialSign(
          'initial-dual-direction-exit-preview',
          DEFAULT_DUAL_DIRECTION_EXIT_PREVIEW_SIGN,
        ),
        createInitialSign('initial-expressway-primary', {
          code,
          name,
          kind,
        }),
        createInitialSign('initial-expressway-g0421', {
          code: 'G0421',
          name: '许广高速',
        }),
      ]
    }

    case 'two-lane-interchange-exit': {
      return [
        createInitialSign('initial-two-lane-interchange-exit', {
          template: 'two-lane-interchange-exit',
          name: '2车道立交枢纽出口',
          exitNumber,
          exitDistance,
          exitName,
          exitDestination: twoLaneExitDestination,
          leftRoute,
          rightRoute,
          leftDirection,
          rightDirection,
        }),
        createInitialSign('initial-direction-guidance', {
          template: 'direction-guidance',
          name: '分向指路标志',
          exitNumber,
          exitDistance,
          exitName,
          exitDestination: roadForkExitDestination,
          leftRoute: 'G78',
          rightRoute: 'G15',
          leftDirection: '东',
          rightDirection: '西',
        }),
        createInitialSign('initial-road-fork-preview', {
          template: 'road-fork-preview',
          name: '道路分岔预告',
          exitNumber,
          exitDistance,
          exitName,
          exitDestination: roadForkExitDestination,
          leftRoute,
          rightRoute,
          leftDirection,
          rightDirection,
        }),
        createInitialSign(
          'initial-entrance-preview-two-directions',
          DEFAULT_ENTRANCE_PREVIEW_TWO_DIRECTIONS_SIGN,
        ),
        createInitialSign(
          'initial-dual-exit-interchange-preview',
          DEFAULT_DUAL_EXIT_INTERCHANGE_PREVIEW_SIGN,
        ),
        createInitialSign(
          'initial-dual-direction-exit-preview',
          DEFAULT_DUAL_DIRECTION_EXIT_PREVIEW_SIGN,
        ),
        createInitialSign('initial-expressway-primary', {
          code,
          name,
          kind,
        }),
        createInitialSign('initial-expressway-g0421', {
          code: 'G0421',
          name: '许广高速',
        }),
      ]
    }

    case 'dual-exit-interchange-preview': {
      return [
        createInitialSign('initial-dual-exit-interchange-preview', {
          template: 'dual-exit-interchange-preview',
          name: '双出口枢纽式互通立体交叉出口预告',
          exitDistance: params.get('exitDistance') ?? '3',
          exitName: params.get('exitName') ?? '永州',
          exitDestination: dualExitDestination,
          leftRoute: dualLeftRoute,
          rightRoute: dualRightRoute,
        }),
        createInitialSign('initial-direction-guidance', DEFAULT_DIRECTION_GUIDANCE_SIGN),
        createInitialSign('initial-road-fork-preview', DEFAULT_ROAD_FORK_PREVIEW_SIGN),
        createInitialSign('initial-two-lane-interchange-exit', DEFAULT_TWO_LANE_SIGN),
        createInitialSign(
          'initial-entrance-preview-two-directions',
          DEFAULT_ENTRANCE_PREVIEW_TWO_DIRECTIONS_SIGN,
        ),
        createInitialSign('initial-expressway-primary', {
          code,
          name,
          kind,
        }),
        createInitialSign('initial-expressway-g55', {
          code: 'G55',
          name: '二广高速',
        }),
      ]
    }

    case 'dual-direction-exit-preview': {
      return [
        createInitialSign(
          'initial-dual-direction-exit-preview',
          {
            ...DEFAULT_DUAL_DIRECTION_EXIT_PREVIEW_SIGN,
            exitNumber: params.get('exitNumber') ?? '133',
            exitName: params.get('exitName') ?? '汕头',
            exitDestination: exitDestinationParam ?? '贺州',
            leftRoute: params.get('leftRoute') ?? 'G78',
            rightRoute: params.get('rightRoute') ?? 'G78',
          },
        ),
        createInitialSign('initial-direction-guidance', DEFAULT_DIRECTION_GUIDANCE_SIGN),
        createInitialSign('initial-road-fork-preview', DEFAULT_ROAD_FORK_PREVIEW_SIGN),
        createInitialSign('initial-two-lane-interchange-exit', DEFAULT_TWO_LANE_SIGN),
        createInitialSign(
          'initial-dual-exit-interchange-preview',
          DEFAULT_DUAL_EXIT_INTERCHANGE_PREVIEW_SIGN,
        ),
        createInitialSign(
          'initial-entrance-preview-two-directions',
          DEFAULT_ENTRANCE_PREVIEW_TWO_DIRECTIONS_SIGN,
        ),
        createInitialSign('initial-expressway-primary', {
          code,
          name,
          kind,
        }),
        createInitialSign('initial-expressway-g0421', {
          code: 'G0421',
          name: '许广高速',
        }),
      ]
    }

    case 'entrance-preview-two-directions': {
      return [
        createInitialSign('initial-entrance-preview-two-directions', {
          ...DEFAULT_ENTRANCE_PREVIEW_TWO_DIRECTIONS_SIGN,
          exitDistance: params.get('exitDistance') ?? '500',
          exitName: params.get('exitName') ?? '汕头',
          exitDestination: exitDestinationParam ?? '深圳',
          rightRoute,
        }),
        createInitialSign('initial-road-fork-preview', {
          template: 'road-fork-preview',
          name: '道路分岔预告',
          exitNumber,
          exitDistance,
          exitName,
          exitDestination: roadForkExitDestination,
          leftRoute,
          rightRoute,
          leftDirection,
          rightDirection,
        }),
        createInitialSign(
          'initial-dual-exit-interchange-preview',
          DEFAULT_DUAL_EXIT_INTERCHANGE_PREVIEW_SIGN,
        ),
        createInitialSign(
          'initial-dual-direction-exit-preview',
          DEFAULT_DUAL_DIRECTION_EXIT_PREVIEW_SIGN,
        ),
        createInitialSign('initial-direction-guidance', DEFAULT_DIRECTION_GUIDANCE_SIGN),
        createInitialSign(
          'initial-urban-expressway-exit-preview',
          DEFAULT_URBAN_EXPRESSWAY_EXIT_PREVIEW_SIGN,
        ),
        createInitialSign(
          'initial-urban-expressway-entrance-preview',
          DEFAULT_URBAN_EXPRESSWAY_ENTRANCE_PREVIEW_SIGN,
        ),
        createInitialSign('initial-expressway-primary', {
          code,
          name,
          kind,
        }),
        createInitialSign('initial-expressway-g0421', {
          code: 'G0421',
          name: '许广高速',
        }),
      ]
    }

    case 'ordinary-road': {
      return [
        createInitialSign('initial-ordinary-road', {
          template: 'ordinary-road',
          kind: 'ordinary-national',
          digits: '105',
          name: '普通道路名称标识',
        }),
        createInitialSign('initial-urban-expressway-road-name', {
          template: 'urban-expressway-road-name',
          urbanRoadName: '北四环',
          name: '无编号快速路道路标识',
        }),
        createInitialSign('initial-expressway-primary', {
          code,
          name,
          kind,
        }),
        createInitialSign('initial-expressway-g0421', {
          code: 'G0421',
          name: '许广高速',
        }),
        createInitialSign('initial-direction-guidance', DEFAULT_DIRECTION_GUIDANCE_SIGN),
        createInitialSign('initial-two-lane-interchange-exit', DEFAULT_TWO_LANE_SIGN),
        createInitialSign(
          'initial-dual-exit-interchange-preview',
          DEFAULT_DUAL_EXIT_INTERCHANGE_PREVIEW_SIGN,
        ),
        createInitialSign(
          'initial-dual-direction-exit-preview',
          DEFAULT_DUAL_DIRECTION_EXIT_PREVIEW_SIGN,
        ),
        createInitialSign(
          'initial-entrance-preview-two-directions',
          DEFAULT_ENTRANCE_PREVIEW_TWO_DIRECTIONS_SIGN,
        ),
      ]
    }

    default:
      return [
        createInitialSign('initial-expressway-primary', {
          code,
          name,
          kind,
        }),
        createInitialSign('initial-expressway-g0421', {
          code: 'G0421',
          name: '许广高速',
        }),
        createInitialSign('initial-ordinary-road', {
          template: 'ordinary-road',
          kind: 'ordinary-national',
          digits: '105',
          name: '普通道路名称标识',
        }),
        createInitialSign('initial-urban-expressway-road-name', {
          template: 'urban-expressway-road-name',
          urbanRoadName: '北四环',
          name: '无编号快速路道路标识',
        }),
        createInitialSign('initial-direction-guidance', DEFAULT_DIRECTION_GUIDANCE_SIGN),
        createInitialSign('initial-road-fork-preview', DEFAULT_ROAD_FORK_PREVIEW_SIGN),
        createInitialSign('initial-two-lane-interchange-exit', DEFAULT_TWO_LANE_SIGN),
        createInitialSign(
          'initial-dual-exit-interchange-preview',
          DEFAULT_DUAL_EXIT_INTERCHANGE_PREVIEW_SIGN,
        ),
        createInitialSign(
          'initial-dual-direction-exit-preview',
          DEFAULT_DUAL_DIRECTION_EXIT_PREVIEW_SIGN,
        ),
        createInitialSign(
          'initial-entrance-preview-two-directions',
          DEFAULT_ENTRANCE_PREVIEW_TWO_DIRECTIONS_SIGN,
        ),
        createInitialSign(
          'initial-urban-expressway-exit-preview',
          DEFAULT_URBAN_EXPRESSWAY_EXIT_PREVIEW_SIGN,
        ),
        createInitialSign(
          'initial-urban-expressway-entrance-preview',
          DEFAULT_URBAN_EXPRESSWAY_ENTRANCE_PREVIEW_SIGN,
        ),
      ]
  }
}

function createInitialSign(id: string, overrides: Partial<Sign>) {
  const sign = restoreSign({
    id,
    ...overrides,
  })
  if (!sign) {throw new Error(`无法创建默认标志：${id}`)}
  return sign
}
