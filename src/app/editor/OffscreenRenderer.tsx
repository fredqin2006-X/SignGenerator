import {
  Component, useCallback, useEffect, useRef, useState, type ReactNode,
} from 'react'

import {
  SignSvg,
} from '@/generators/generator'
import {
  serializeSvg,
} from '@/lib/export'
import type {
  Sign,
} from '@/lib/types'

interface Job {
  signs: Sign[]
  resolve: (svgs: Array<string | null>) => void
}

/**
 * 批量导出用：把一组标志渲染到屏幕外，读出 SVG 文本。
 * 渲染在应用树内，所以字体、色板等上下文与预览一致。
 */
export function useOffscreenRenderer(roadSignList: Sign[]) {
  const [job, setJob] = useState<Job | null>(null)
  const render = useCallback((signs: Sign[]) => new Promise<Array<string | null>>((resolve) => {
    setJob({
      signs, resolve,
    })
  }), [])
  const host = job
    ? <Host job={job} roadSignList={roadSignList} onDone={() => setJob(null)} />
    : null
  return {
    render, host, busy: job !== null,
  }
}

function Host({
  job, roadSignList, onDone,
}: { job: Job; roadSignList: Sign[]; onDone: () => void }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    // 等两帧，让个别生成器在 effect 里完成测量后再读取。
    let second = 0
    const first = requestAnimationFrame(() => {
      second = requestAnimationFrame(() => {
        const slots = Array.from(ref.current?.children ?? [])
        job.resolve(slots.map((slot) => {
          const svg = slot.querySelector<SVGSVGElement>('svg[role=img]') ?? slot.querySelector('svg')
          return svg ? serializeSvg(svg) : null
        }))
        onDone()
      })
    })
    return () => {
      cancelAnimationFrame(first)
      cancelAnimationFrame(second)
    }
  }, [job, onDone])
  return <div
    ref={ref}
    aria-hidden
    style={{
      position: 'fixed', left: -20000, top: 0, width: 800, height: 600, overflow: 'hidden', visibility: 'hidden',
    }}
  >
    {job.signs.map(sign => <div key={sign.id} style={{
      width: 800, height: 600,
    }}>
      <Skip><SignSvg sign={sign} roadSignList={roadSignList} /></Skip>
    </div>)}
  </div>
}

/** 某个标志渲染出错时跳过它，不影响其余标志导出。 */
class Skip extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = {
    failed: false,
  }

  static getDerivedStateFromError() {
    return {
      failed: true,
    }
  }

  render() {
    return this.state.failed ? null : this.props.children
  }
}
