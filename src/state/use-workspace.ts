import {
  useCallback, useEffect, useMemo, useReducer, useState,
} from 'react'

import {
  createSign,
  isForkTemplate,
  isRoadSignTemplate,
  normalizeUpdatedSign,
  restoreSign,
} from '@/lib/sign-model'
import type {
  ExpresswayKind, Sign, SignTemplate,
} from '@/lib/types'
import {
  isSpecTemplate, prefillRoutes,
} from '@/signs/gb/registry'

import {
  loadSavedWorkspace,
  saveWorkspace,
  useInitialWorkspaceFactory,
  type WorkspaceState,
} from './workspace-storage'

/** 撤销栈深度。 */
const HISTORY_LIMIT = 80
/** 同一处连续修改（比如连续打字）在这段时间内合并成一步撤销。 */
const MERGE_WINDOW_MS = 800

interface History {
  past: WorkspaceState[]
  present: WorkspaceState
  future: WorkspaceState[]
  mergeKey?: string
  mergeAt?: number
}

type Action =
  | { type: 'apply'; update: (state: WorkspaceState) => WorkspaceState; mergeKey?: string; now: number }
  | { type: 'select'; id: string }
  | { type: 'undo' }
  | { type: 'redo' }
  | { type: 'reset'; state: WorkspaceState }

function reducer(history: History, action: Action): History {
  switch (action.type) {
    case 'apply': {
      const next = action.update(history.present)
      if (next === history.present) {return history}
      const merge = action.mergeKey !== undefined
        && action.mergeKey === history.mergeKey
        && action.now - (history.mergeAt ?? 0) < MERGE_WINDOW_MS
      return {
        past: merge ? history.past : [...history.past, history.present].slice(-HISTORY_LIMIT),
        present: next,
        future: [],
        mergeKey: action.mergeKey,
        mergeAt: action.now,
      }
    }
    case 'select':
      // 切换选中不进撤销栈，但会打断“连续修改”的合并。
      return history.present.selectedId === action.id ? history : {
        ...history,
        present: {
          ...history.present,
          selectedId: action.id,
        },
        mergeKey: undefined,
      }
    case 'undo': {
      const previous = history.past.at(-1)
      if (!previous) {return history}
      return {
        past: history.past.slice(0, -1),
        present: previous,
        future: [history.present, ...history.future],
      }
    }
    case 'redo': {
      const [next, ...rest] = history.future
      if (!next) {return history}
      return {
        past: [...history.past, history.present],
        present: next,
        future: rest,
      }
    }
    case 'reset':
      return {
        past: [],
        present: action.state,
        future: [],
      }
  }
}

export type StorageIssue = { raw: string; message: string } | null

/**
 * 整个工作区的状态：全部标志、当前选中、撤销/重做、本地保存。
 * 所有改动都经过 apply，所以都能撤销。
 */
export function useWorkspace() {
  const createInitial = useInitialWorkspaceFactory()
  // 编辑器只在客户端渲染（字体加载完才挂载），所以可以在初始化时同步读取 localStorage。
  const [loadResult] = useState(loadSavedWorkspace)
  const [history, dispatch] = useReducer(reducer, null, () => ({
    past: [],
    present: loadResult.status === 'ok' ? loadResult.workspace : createInitial(),
    future: [],
  }))
  const [storageIssue, setStorageIssue] = useState<StorageIssue>(
    loadResult.status === 'error' ? {
      raw: loadResult.raw, message: loadResult.message,
    } : null,
  )
  const {
    signs, selectedId,
  } = history.present

  useEffect(() => {
    if (storageIssue) {return}
    saveWorkspace(history.present)
  }, [history.present, storageIssue])

  const apply = useCallback((
    update: (state: WorkspaceState) => WorkspaceState,
    mergeKey?: string,
  ) => {
    dispatch({
      type: 'apply', update, mergeKey, now: Date.now(),
    })
  }, [])

  const selectedSign = useMemo(
    () => signs.find(sign => sign.id === selectedId) ?? signs[0],
    [signs, selectedId],
  )
  /** 可被其他标志引用的道路名称标识（编号牌、路名牌）。 */
  const roadSignList = useMemo(
    () => signs.filter(sign => isRoadSignTemplate(sign.template)),
    [signs],
  )
  /** 旧版分岔类面板只接受编号牌，不含城市道路路名牌。 */
  const expresswaySignList = useMemo(
    () => roadSignList.filter(sign => sign.template !== 'urban-road-name'),
    [roadSignList],
  )

  const addSign = useCallback((template: SignTemplate) => {
    const base = createSign({
      template,
    })
    const sign = isSpecTemplate(template) ? restoreSign({
      ...base,
      specConfig: prefillRoutes(template, base.specConfig, roadSignList),
    }) ?? base : base
    apply(state => insertAfter(state, sign))
    return sign
  }, [apply, roadSignList])

  const duplicateSign = useCallback((id: string) => {
    apply((state) => {
      const source = state.signs.find(sign => sign.id === id)
      if (!source) {return state}
      const copy = restoreSign({
        ...structuredClone(source),
        id: undefined,
        name: `${source.name} 副本`,
      })
      return copy ? insertAfter(state, copy, id) : state
    })
  }, [apply])

  const deleteSign = useCallback((id: string) => {
    apply((state) => {
      const index = state.signs.findIndex(sign => sign.id === id)
      if (index < 0) {return state}
      const next = state.signs.filter(sign => sign.id !== id)
      return {
        signs: next,
        selectedId: state.selectedId === id
          ? (next[index] ?? next[index - 1])?.id ?? ''
          : state.selectedId,
      }
    })
  }, [apply])

  const updateSignById = useCallback((id: string, updates: Partial<Sign>) => {
    apply(state => ({
      ...state,
      signs: updateSignAndReferences(state.signs, id, updates),
    }), `update:${id}:${Object.keys(updates).sort().join(',')}`)
  }, [apply])

  const updateSelected = useCallback((updates: Partial<Sign>) => {
    if (selectedSign) {updateSignById(selectedSign.id, updates)}
  }, [selectedSign, updateSignById])

  const reorderSign = useCallback((id: string, targetId: string, position: 'before' | 'after') => {
    apply((state) => {
      if (id === targetId) {return state}
      const moved = state.signs.find(sign => sign.id === id)
      if (!moved || !state.signs.some(sign => sign.id === targetId)) {return state}
      const rest = state.signs.filter(sign => sign.id !== id)
      const targetIndex = rest.findIndex(sign => sign.id === targetId)
      rest.splice(position === 'before' ? targetIndex : targetIndex + 1, 0, moved)
      return {
        signs: rest,
        selectedId: id,
      }
    })
  }, [apply])

  /** 导入：追加时和现有 id 冲突的标志换新 id，并同步改掉导入数据内部对它的引用。 */
  const importSigns = useCallback((incoming: Sign[], mode: 'append' | 'replace') => {
    apply((state) => {
      if (mode === 'replace') {
        return {
          signs: incoming,
          selectedId: incoming[0]?.id ?? '',
        }
      }
      const taken = new Set(state.signs.map(sign => sign.id))
      let text = JSON.stringify(incoming)
      for (const sign of incoming) {
        if (!taken.has(sign.id)) {continue}
        const fresh = createSign({
          template: sign.template,
        }).id
        text = text.split(JSON.stringify(sign.id)).join(JSON.stringify(fresh))
      }
      const remapped = (JSON.parse(text) as unknown[])
        .map(restoreSign)
        .filter((sign): sign is Sign => Boolean(sign))
      return {
        signs: [...state.signs, ...remapped],
        selectedId: remapped[0]?.id ?? state.selectedId,
      }
    })
  }, [apply])

  const clearStorageIssue = useCallback(() => setStorageIssue(null), [])

  return {
    signs,
    selectedId: selectedSign?.id ?? '',
    selectedSign: selectedSign as Sign | undefined,
    roadSignList,
    expresswaySignList,
    canUndo: history.past.length > 0,
    canRedo: history.future.length > 0,
    storageIssue,
    clearStorageIssue,
    undo: useCallback(() => dispatch({
      type: 'undo',
    }), []),
    redo: useCallback(() => dispatch({
      type: 'redo',
    }), []),
    selectSign: useCallback((id: string) => dispatch({
      type: 'select', id,
    }), []),
    addSign,
    duplicateSign,
    deleteSign,
    updateSignById,
    updateSelected,
    reorderSign,
    importSigns,
  }
}

export type Workspace = ReturnType<typeof useWorkspace>

function insertAfter(state: WorkspaceState, sign: Sign, afterId = state.selectedId) {
  const index = state.signs.findIndex(item => item.id === afterId)
  const signs = [...state.signs]
  signs.splice(index < 0 ? signs.length : index + 1, 0, sign)
  return {
    signs,
    selectedId: sign.id,
  }
}

/** 引用了某条道路名称标识的其他标志（删除前提醒用）。 */
export function signsReferencing(signs: Sign[], id: string) {
  const needle = JSON.stringify(id)
  return signs.filter(sign => sign.id !== id && JSON.stringify(sign).includes(needle))
}

function updateSignAndReferences(signs: Sign[], id: string, updates: Partial<Sign>) {
  const previous = signs.find(sign => sign.id === id)
  if (!previous) {return signs}

  const updated = normalizeUpdatedSign(previous, updates)
  const nextSigns = signs.map(sign => sign.id === id ? updated : sign)
  if (
    !isRoadSignTemplate(previous.template)
    || !isRoadSignTemplate(updated.template)
  ) {return nextSigns}

  return nextSigns.map(sign => syncForkRouteReference(sign, previous, updated))
}

function syncForkRouteReference(sign: Sign, previous: Sign, updated: Sign) {
  if (!isForkTemplate(sign.template) && sign.template !== 'ordinary-road-exit') {return sign}

  const updates: Partial<Sign> = {
  }
  if (sign.template !== 'ordinary-road-exit') {
    if (
      sign.leftRouteSignId === previous.id
      || !sign.leftRouteSignId && sign.leftRoute === previous.code
    ) {
      Object.assign(updates, routeReferenceUpdates('left', updated))
    }
    if (
      sign.rightRouteSignId === previous.id
      || !sign.rightRouteSignId && sign.rightRoute === previous.code
    ) {
      Object.assign(updates, routeReferenceUpdates('right', updated))
    }
  }
  if (sign.template === 'ordinary-road-exit' && sign.ordinaryExitRoadSignId === previous.id) {
    Object.assign(updates, {
      kind: updated.template === 'urban-expressway-road-name'
        ? 'urban-expressway'
        : updated.template === 'urban-road-name' ? 'urban-road' : updated.kind,
      code: updated.code,
      digits: updated.digits,
      provinceLabel: updated.provinceLabel,
      threeDigitDescend: updated.threeDigitDescend,
      urbanRoadName: updated.urbanRoadName,
    })
  }

  return Object.keys(updates).length > 0 ? normalizeUpdatedSign(sign, updates) : sign
}

function routeReferenceUpdates(side: 'left' | 'right', sign: Sign) {
  const kind = sign.kind as ExpresswayKind
  return side === 'left' ? {
    leftRoute: sign.code,
    leftRouteSignId: sign.id,
    leftRouteKind: kind,
    leftRouteProvinceLabel: sign.provinceLabel,
    leftRouteThreeDigitDescend: sign.threeDigitDescend,
  } : {
    rightRoute: sign.code,
    rightRouteSignId: sign.id,
    rightRouteKind: kind,
    rightRouteProvinceLabel: sign.provinceLabel,
    rightRouteThreeDigitDescend: sign.threeDigitDescend,
  }
}
