'use client'
import {
  Component, Suspense, useMemo, type ErrorInfo, type ReactNode,
} from 'react'

import {
  useSearchParams,
} from 'next/navigation'

import {
  prefillRoutes, specDefinitions,
} from '@/gb/registry'
import {
  SignSvg,
} from '@/generators/generator'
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
 * 模板图库：用默认值渲染所有新模板（gb-*），供核对版式。
 * ?only=gb-xxx 只看一个；?config={...} 覆盖它的配置（JSON）。
 */
function Gallery() {
  const params = useSearchParams()
  const only = params.get('only')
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
  const signs = useMemo(() => specDefinitions()
    .filter(definition => !only || definition.template === only)
    .map((definition) => {
      let overrides = {
      }
      if (configParam && only) {
        try { overrides = JSON.parse(configParam) } catch { /* 忽略无效 JSON */ }
      }
      return {
        definition,
        sign: createSign({
          template: definition.template,
          specConfig: prefillRoutes(definition.template, {
            ...structuredClone(definition.defaults), ...overrides,
          }, roadSignList),
        }),
      }
    }), [only, configParam, roadSignList])

  return <main className="min-h-0 flex-1 overflow-auto p-6">
    <h1 className="mb-4 text-lg font-semibold">模板图库（{signs.length}）</h1>
    <div className={only ? 'grid gap-4' : 'grid grid-cols-[repeat(auto-fill,minmax(18rem,1fr))] gap-4'}>
      {signs.map(({
        definition, sign,
      }) => <figure
        key={definition.template}
        data-template={definition.template}
        className="flex flex-col gap-2 rounded-lg border bg-background p-3"
      >
        <div className={`flex items-center justify-center rounded bg-muted p-3 [&>svg]:h-full [&>svg]:w-full ${only ? 'h-[80vh]' : 'h-56'}`}>
          <Boundary>
            <SignSvg sign={sign} roadSignList={roadSignList} />
          </Boundary>
        </div>
        <figcaption className="text-xs">
          <strong>{definition.gb.code}</strong> {definition.label}
          <span className="ml-1 text-muted-foreground">
            {definition.template} · {definition.gb.drawing}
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
