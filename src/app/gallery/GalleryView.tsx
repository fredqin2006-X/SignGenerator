'use client'
import {
  Component, Suspense, useMemo, type ErrorInfo, type ReactNode,
} from 'react'

import {
  useSearchParams,
} from 'next/navigation'

import {
  isSpecTemplate, prefillRoutes, specDefinition,
} from '@/gb/registry'
import {
  SignSvg,
} from '@/generators/generator'
import {
  catalog,
} from '@/lib/catalog'
import {
  createSign,
} from '@/lib/sign-model'
import type {
  Sign,
} from '@/lib/types'

class Boundary extends Component<{ children: ReactNode }, { error: string }> {
  state = {
    error: '',
  }

  static getDerivedStateFromError(error: Error) {
    return {
      error: error.message,
    }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('图库渲染失败', error, info)
  }

  render() {
    return this.state.error
      ? <p className="text-xs text-destructive">渲染失败：{this.state.error}</p>
      : this.props.children
  }
}

/**
 * 模板图库：用默认值渲染全部模板，供核对版式。
 * ?set=gb 只看新模板，?set=legacy 只看旧版模板；?only=<模板> 只看一个，
 * ?config={...} 覆盖配置（JSON；新模板覆盖 specConfig，旧版模板覆盖 Sign 字段）。
 */
function Gallery() {
  const params = useSearchParams()
  const only = params.get('only')
  const set = params.get('set')
  const configParam = params.get('config')
  const roadSignList = useMemo<Sign[]>(() => [
    createSign({
      template: 'expressway', code: 'G15', name: '沈海高速',
    }),
    createSign({
      template: 'expressway', kind: 'provincial', code: 'S17', provinceLabel: '苏', name: '蚌合高速',
    }),
    createSign({
      template: 'ordinary-road', kind: 'ordinary-national', digits: '105',
    }),
  ].map((sign, index) => ({
    ...sign,
    id: `gallery-route-${index}`,
  })), [])
  const items = useMemo(() => catalog()
    .filter(entry => !only || entry.template === only)
    .filter(entry => !set || set === 'gb' === isSpecTemplate(entry.template))
    .map((entry) => {
      const definition = specDefinition(entry.template)
      let overrides = {
      }
      if (configParam && only) {
        try { overrides = JSON.parse(configParam) } catch { /* 忽略无效 JSON */ }
      }
      if (!definition) {
        // 旧版模板：?config= 覆盖 Sign 的字段，例如 {"exitDistance":"1"}。
        return {
          entry, drawing: undefined, sign: createSign({
            ...overrides, template: entry.template,
          }),
        }
      }
      return {
        entry,
        drawing: definition.gb.drawing,
        sign: createSign({
          template: definition.template,
          specConfig: prefillRoutes(definition.template, {
            ...structuredClone(definition.defaults), ...overrides,
          }, roadSignList),
        }),
      }
    }), [only, set, configParam, roadSignList])

  return <main className="min-h-0 flex-1 overflow-auto p-6">
    <h1 className="mb-4 text-lg font-semibold">模板图库（{items.length}）</h1>
    <div className={only ? 'grid gap-4' : 'grid grid-cols-[repeat(auto-fill,minmax(18rem,1fr))] gap-4'}>
      {items.map(({
        entry, drawing, sign,
      }) => <figure
        key={entry.template}
        data-template={entry.template}
        className="flex flex-col gap-2 rounded-lg border bg-background p-3"
      >
        <div className={`flex items-center justify-center rounded bg-muted p-3 [&>svg]:h-full [&>svg]:w-full ${only ? 'h-[80vh]' : 'h-56'}`}>
          <Boundary>
            <SignSvg sign={sign} roadSignList={roadSignList} />
          </Boundary>
        </div>
        <figcaption className="text-xs">
          <strong>{entry.gb}</strong> {entry.label}
          <span className="ml-1 text-muted-foreground">
            {entry.template}{drawing ? ` · ${drawing}` : ''}
          </span>
        </figcaption>
      </figure>)}
    </div>
  </main>
}

export function GalleryView() {
  return <Suspense>
    <Gallery />
  </Suspense>
}
