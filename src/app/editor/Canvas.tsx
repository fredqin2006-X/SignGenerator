import {
  Component,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
  type ErrorInfo,
  type ReactNode,
  type Ref,
  type PointerEvent as ReactPointerEvent,
} from 'react'

import {
  ChevronDown, Copy, Download, Maximize, Minus, Plus,
} from 'lucide-react'

import {
  Button,
} from '@/components/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/dropdown-menu'
import {
  SignSvg, signFilename,
} from '@/generators/generator'
import {
  downloadBlob, serializeSvg, svgBlob, svgToPng,
} from '@/lib/export'
import type {
  Sign,
} from '@/lib/types'
import {
  cn,
} from '@/lib/utils'

const MIN_SCALE = 0.25
const MAX_SCALE = 12
// 滚轮 delta（px）→ 缩放倍率。鼠标滚轮一格约 100px（截到 50），约 13%。
const WHEEL_ZOOM_SPEED = 0.0025
const WHEEL_DELTA_LIMIT = 50
const PNG_SIZES = [1024, 2048, 4096] as const

export type CanvasBackground = 'dots' | 'dark' | 'checker'

const BACKGROUNDS: Array<{ value: CanvasBackground; label: string }> = [
  {
    value: 'dots', label: '浅色',
  },
  {
    value: 'dark', label: '深色',
  },
  {
    value: 'checker', label: '棋盘格',
  },
]

interface Offset {
  x: number
  y: number
}

interface View {
  scale: number
  x: number
  y: number
}

const FIT_VIEW: View = {
  scale: 1,
  x: 0,
  y: 0,
}

interface Measurement {
  start: Offset
  end: Offset
  startPoint: Offset
  endPoint: Offset
}

export interface CanvasHandle {
  fit: () => void
  zoom: (multiplier: number) => void
  downloadSvg: () => void
}

interface CanvasProps {
  sign: Sign
  roadSignList: Sign[]
  background: CanvasBackground
  onBackgroundChange: (background: CanvasBackground) => void
  onNotify: (message: string) => void
  handleRef?: Ref<CanvasHandle>
}

/**
 * 中间的预览画布。缩放以“适合窗口”为 100%；切换标志时自动回到适合窗口。
 * 拖动平移、滚轮缩放；控制台输入 position / px 可打开坐标与测距工具（开发用）。
 */
export function Canvas(props: CanvasProps) {
  // 按标志 id 重新挂载，视图自然回到适合窗口。
  return <Viewport key={props.sign.id} {...props} />
}

function Viewport({
  sign, roadSignList, background, onBackgroundChange, onNotify, handleRef,
}: CanvasProps) {
  // `view` 驱动渲染；`viewRef` 总是最新值，连续的滚轮/指针事件按最新视图计算。
  const [view, setView] = useState<View>(FIT_VIEW)
  const viewRef = useRef<View>(FIT_VIEW)
  const areaRef = useRef<HTMLDivElement>(null)
  const contentRef = useRef<HTMLDivElement>(null)
  const [isDragging, setIsDragging] = useState(false)
  const [showPosition, setShowPosition] = useState(false)
  const [showPixelMeasure, setShowPixelMeasure] = useState(false)
  const [boardPosition, setBoardPosition] = useState<Offset | null>(null)
  const [measurement, setMeasurement] = useState<Measurement | null>(null)
  const dragging = useRef(false)
  const measuring = useRef(false)
  const lastPosition = useRef<Offset>({
    x: 0,
    y: 0,
  })

  const applyView = useCallback((next: View) => {
    viewRef.current = next
    setView(next)
  }, [])

  // 缩放时让画布内的点 (anchorX, anchorY) 在屏幕上保持不动；不给锚点就以画布中心为准。
  const zoomAt = useCallback((multiplier: number, anchorX?: number, anchorY?: number) => {
    const area = areaRef.current
    const content = contentRef.current
    if (!area || !content) {return}
    const current = viewRef.current
    const scale = Math.min(MAX_SCALE, Math.max(MIN_SCALE, current.scale * multiplier))
    if (scale === current.scale) {return}
    const ax = anchorX ?? area.clientWidth / 2
    const ay = anchorY ?? area.clientHeight / 2
    // offset* 不受 CSS transform 影响，即未变换时的布局中心；transform-origin 在中心：
    // 屏幕坐标 = 中心 + 平移 + (p - 中心) × 缩放。
    const cx = content.offsetLeft + content.offsetWidth / 2
    const cy = content.offsetTop + content.offsetHeight / 2
    const ratio = scale / current.scale
    applyView({
      scale,
      x: (ax - cx) * (1 - ratio) + current.x * ratio,
      y: (ay - cy) * (1 - ratio) + current.y * ratio,
    })
  }, [applyView])

  const currentSvg = useCallback(
    () => contentRef.current?.querySelector<SVGSVGElement>('svg[role=img]') ?? null,
    [],
  )

  const downloadSvg = useCallback(() => {
    const svg = currentSvg()
    if (!svg) {return}
    downloadBlob(svgBlob(serializeSvg(svg)), signFilename(sign))
  }, [currentSvg, sign])

  async function downloadPng(size: number) {
    const svg = currentSvg()
    if (!svg) {return}
    try {
      const png = await svgToPng(serializeSvg(svg), size)
      downloadBlob(png, signFilename(sign).replace(/\.svg$/i, '') + `_${size}px.png`)
    } catch (error) {
      onNotify(`PNG 导出失败：${error instanceof Error ? error.message : String(error)}`)
    }
  }

  async function copySvg() {
    const svg = currentSvg()
    if (!svg) {return}
    try {
      await navigator.clipboard.writeText(serializeSvg(svg))
      onNotify('已复制 SVG 代码')
    } catch {
      onNotify('浏览器不允许写入剪贴板')
    }
  }

  useImperativeHandle(handleRef, () => ({
    fit: () => applyView(FIT_VIEW),
    zoom: (multiplier: number) => zoomAt(multiplier),
    downloadSvg,
  }), [applyView, zoomAt, downloadSvg])

  useEffect(() => {
    const area = areaRef.current
    if (!area) {return}
    const handleWheel = (event: WheelEvent) => {
      event.preventDefault()
      // Firefox 的行/页 delta 统一换成像素。
      const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? area.clientHeight : 1
      const delta = Math.max(-WHEEL_DELTA_LIMIT, Math.min(WHEEL_DELTA_LIMIT, event.deltaY * unit))
      const rect = area.getBoundingClientRect()
      zoomAt(
        Math.exp(-delta * WHEEL_ZOOM_SPEED),
        event.clientX - rect.left,
        event.clientY - rect.top,
      )
    }
    area.addEventListener('wheel', handleWheel, {
      passive: false,
    })
    return () => area.removeEventListener('wheel', handleWheel)
  }, [zoomAt])

  useDevToggle('position', 'sign-preview-position-toggle', 'position overlay toggled', () => setShowPosition(current => !current))
  useDevToggle('px', 'sign-preview-pixel-measure-toggle', 'pixel measurer toggled', () => {
    setShowPixelMeasure((current) => {
      if (current) {setMeasurement(null)}
      return !current
    })
  })

  /** 屏幕坐标 → 牌面 viewBox 坐标。SVG 按 xMidYMid meet 居中，要扣掉留白。 */
  function boardPositionFromClient(clientX: number, clientY: number) {
    const svg = currentSvg()
    if (!svg) {return null}
    const rect = svg.getBoundingClientRect()
    const box = svg.viewBox.baseVal
    if (rect.width <= 0 || rect.height <= 0 || !box || box.width <= 0 || box.height <= 0) {
      return null
    }
    const scale = Math.min(rect.width / box.width, rect.height / box.height)
    const left = rect.left + (rect.width - box.width * scale) / 2
    const top = rect.top + (rect.height - box.height * scale) / 2
    return {
      x: box.x + (clientX - left) / scale,
      y: box.y + (clientY - top) / scale,
    }
  }

  function areaPointFromClient(clientX: number, clientY: number) {
    const rect = areaRef.current?.getBoundingClientRect()
    return rect ? {
      x: clientX - rect.left,
      y: clientY - rect.top,
    } : null
  }

  function measurePoint(event: ReactPointerEvent<HTMLDivElement>) {
    const board = boardPositionFromClient(event.clientX, event.clientY)
    const point = areaPointFromClient(event.clientX, event.clientY)
    return board && point ? {
      board,
      point,
    } : null
  }

  // 左键平移（测距开启时为测距），中键始终平移。
  function startDrag(event: ReactPointerEvent<HTMLDivElement>) {
    if (event.button !== 0 && event.button !== 1) {return}
    event.preventDefault()
    if (showPixelMeasure && event.button === 0) {
      const point = measurePoint(event)
      if (!point) {return}
      measuring.current = true
      setMeasurement({
        start: point.board,
        end: point.board,
        startPoint: point.point,
        endPoint: point.point,
      })
      event.currentTarget.setPointerCapture(event.pointerId)
      return
    }
    dragging.current = true
    lastPosition.current = {
      x: event.clientX,
      y: event.clientY,
    }
    setIsDragging(true)
    event.currentTarget.setPointerCapture(event.pointerId)
  }

  function moveDrag(event: ReactPointerEvent<HTMLDivElement>) {
    if (showPosition || showPixelMeasure) {
      setBoardPosition(boardPositionFromClient(event.clientX, event.clientY))
    }
    if (measuring.current) {
      const point = measurePoint(event)
      if (point) {
        setMeasurement((current) => {
          if (!current) {return null}
          // 按住 Shift 锁定水平或竖直方向。
          if (!event.shiftKey) {return {
            ...current, end: point.board, endPoint: point.point,
          }}
          const horizontal = Math.abs(point.board.x - current.start.x)
            >= Math.abs(point.board.y - current.start.y)
          return horizontal ? {
            ...current,
            end: {
              x: point.board.x, y: current.start.y,
            },
            endPoint: {
              x: point.point.x, y: current.startPoint.y,
            },
          } : {
            ...current,
            end: {
              x: current.start.x, y: point.board.y,
            },
            endPoint: {
              x: current.startPoint.x, y: point.point.y,
            },
          }
        })
      }
      return
    }
    if (!dragging.current) {return}
    // 这里先算好位移：函数式 setState 会在 lastPosition 被改写之后才执行，位移永远是 0。
    const current = viewRef.current
    applyView({
      ...current,
      x: current.x + event.clientX - lastPosition.current.x,
      y: current.y + event.clientY - lastPosition.current.y,
    })
    lastPosition.current = {
      x: event.clientX,
      y: event.clientY,
    }
  }

  function endDrag(event: ReactPointerEvent<HTMLDivElement>) {
    dragging.current = false
    measuring.current = false
    setIsDragging(false)
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId)
    }
  }

  const measureDelta = measurement ? {
    x: measurement.end.x - measurement.start.x,
    y: measurement.end.y - measurement.start.y,
  } : null
  const isFit = view.scale === 1 && view.x === 0 && view.y === 0

  return (
    <section className="flex h-full min-h-0 min-w-0 flex-col" aria-label="预览">
      <div className="flex h-11 shrink-0 items-center gap-1 border-b bg-background px-2">
        <div className="flex items-center rounded-md border">
          <Button variant="ghost" size="icon" className="size-8 rounded-r-none" onClick={() => zoomAt(0.8)} title="缩小（-）" aria-label="缩小">
            <Minus className="size-3.5" />
          </Button>
          <button
            type="button"
            onClick={() => applyView(FIT_VIEW)}
            className="h-8 w-14 border-x text-xs tabular-nums text-muted-foreground hover:bg-accent hover:text-accent-foreground"
            title="适合窗口（F）"
          >
            {Math.round(view.scale * 100)}%
          </button>
          <Button variant="ghost" size="icon" className="size-8 rounded-l-none" onClick={() => zoomAt(1.25)} title="放大（+）" aria-label="放大">
            <Plus className="size-3.5" />
          </Button>
        </div>
        <Button
          variant="ghost" size="icon" className="size-8" onClick={() => applyView(FIT_VIEW)} disabled={isFit}
          title="适合窗口（F）" aria-label="适合窗口"
        >
          <Maximize className="size-3.5" />
        </Button>
        <div role="radiogroup" aria-label="画布背景" className="ml-1 flex items-center gap-0.5 rounded-md bg-muted p-0.5 max-sm:hidden">
          {BACKGROUNDS.map(option => <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={background === option.value}
            onClick={() => onBackgroundChange(option.value)}
            className={cn(
              'h-7 rounded px-2 text-xs',
              background === option.value ? 'bg-background font-medium text-foreground shadow-xs' : 'text-muted-foreground hover:text-foreground',
            )}
          >
            {option.label}
          </button>)}
        </div>
        <div className="ml-auto flex items-center">
          <Button size="default" className="h-8 rounded-r-none px-3 text-xs" onClick={downloadSvg} title="下载 SVG（Ctrl+S）">
            <Download className="size-3.5" />
            下载 SVG
          </Button>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button size="icon" className="h-8 w-7 rounded-l-none border-l border-primary-foreground/25" aria-label="更多导出格式">
                <ChevronDown className="size-3.5" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="min-w-48">
              <DropdownMenuLabel>导出当前标志</DropdownMenuLabel>
              <DropdownMenuItem onSelect={downloadSvg}>
                <Download className="size-3.5" />SVG 矢量图
              </DropdownMenuItem>
              {PNG_SIZES.map(size => <DropdownMenuItem
                key={size}
                onSelect={() => void downloadPng(size)}
              >
                <Download className="size-3.5" />PNG · 长边 {size} px
              </DropdownMenuItem>)}
              <DropdownMenuSeparator />
              <DropdownMenuItem onSelect={() => void copySvg()}>
                <Copy className="size-3.5" />复制 SVG 代码
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
      <div
        ref={areaRef}
        className={cn(
          'relative min-h-0 flex-1 touch-none select-none overflow-hidden p-6 md:p-10 xl:p-16',
          background === 'dark' ? 'canvas-dark' : background === 'checker' ? 'canvas-checker' : 'canvas-dots',
          showPixelMeasure ? 'cursor-crosshair' : isDragging ? 'cursor-grabbing' : 'cursor-grab',
        )}
        onPointerDownCapture={startDrag}
        onMouseDown={(event) => {
          // 阻止浏览器的中键自动滚动，中键才能用来平移。
          if (event.button === 1) {event.preventDefault()}
        }}
        onDoubleClick={() => applyView(FIT_VIEW)}
        onPointerMove={moveDrag}
        onPointerLeave={() => setBoardPosition(null)}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onLostPointerCapture={endDrag}
      >
        {showPosition && <output className="pointer-events-none absolute right-3 top-3 z-10 rounded-md border bg-background/95 px-2.5 py-1.5 text-xs font-medium tabular-nums shadow-sm">
          x {boardPosition ? boardPosition.x.toFixed(1) : '--'} y {boardPosition ? boardPosition.y.toFixed(1) : '--'}
        </output>}
        {showPixelMeasure && <>
          <output className={cn('pointer-events-none absolute right-3 z-10 rounded-md border bg-background/95 px-2.5 py-1.5 text-xs font-medium tabular-nums shadow-sm', showPosition ? 'top-12' : 'top-3')}>
            dx {measureDelta ? Math.abs(measureDelta.x).toFixed(1) : '--'} dy {measureDelta ? Math.abs(measureDelta.y).toFixed(1) : '--'} px {measureDelta ? Math.hypot(measureDelta.x, measureDelta.y).toFixed(1) : '--'}
          </output>
          {measurement && <PixelMeasureOverlay measurement={measurement} />}
        </>}
        <SignErrorBoundary key={JSON.stringify([sign, roadSignList])}>
          <div
            ref={contentRef}
            className="size-full [&>svg]:block [&>svg]:size-full [&>svg]:drop-shadow-[0_8px_18px_rgba(15,23,42,0.22)]"
            style={{
              transform: `translate(${view.x}px, ${view.y}px) scale(${view.scale})`,
            }}
          >
            <SignSvg sign={sign} roadSignList={roadSignList} />
          </div>
        </SignErrorBoundary>
      </div>
    </section>
  )
}

/** 在控制台输入某个全局名时切换开发工具（沿用旧版的 position / px）。 */
function useDevToggle(name: string, eventName: string, message: string, toggle: () => void) {
  const toggleRef = useRef(toggle)
  useEffect(() => {
    toggleRef.current = toggle
  })
  useEffect(() => {
    const handler = () => toggleRef.current()
    const previous = Object.getOwnPropertyDescriptor(window, name)
    window.addEventListener(eventName, handler)
    if (!previous || previous.configurable) {
      Object.defineProperty(window, name, {
        configurable: true,
        get() {
          window.dispatchEvent(new Event(eventName))
          return message
        },
      })
    }
    return () => {
      window.removeEventListener(eventName, handler)
      if (previous) {
        Object.defineProperty(window, name, previous)
      } else {
        delete (window as unknown as Record<string, unknown>)[name]
      }
    }
  }, [name, eventName, message])
}

function PixelMeasureOverlay({
  measurement,
}: { measurement: Measurement }) {
  const {
    x: x1, y: y1,
  } = measurement.startPoint
  const {
    x: x2, y: y2,
  } = measurement.endPoint
  const angle = Math.atan2(y2 - y1, x2 - x1) * 180 / Math.PI
  return (
    <div className="pointer-events-none absolute inset-0 z-10">
      <div
        className="absolute border border-primary/70 bg-primary/10"
        style={{
          left: Math.min(x1, x2),
          top: Math.min(y1, y2),
          width: Math.abs(x2 - x1),
          height: Math.abs(y2 - y1),
        }}
      />
      <div
        className="absolute h-px origin-left bg-primary"
        style={{
          left: x1, top: y1, width: Math.hypot(x2 - x1, y2 - y1), transform: `rotate(${angle}deg)`,
        }}
      />
      {[[x1, y1], [x2, y2]].map(([left, top], index) => <span
        key={index}
        className="absolute size-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary"
        style={{
          left, top,
        }}
      />)}
    </div>
  )
}

class SignErrorBoundary extends Component<{ children: ReactNode }, { error: Error | null }> {
  state = {
    error: null as Error | null,
  }

  static getDerivedStateFromError(error: Error) {
    return {
      error,
    }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('标志预览渲染失败', error, info)
  }

  render() {
    if (this.state.error) {
      return (
        <div className="flex size-full items-center justify-center">
          <p className="max-w-sm rounded-md border border-destructive/40 bg-background p-4 text-sm text-destructive">
            预览渲染失败：{this.state.error.message}
          </p>
        </div>
      )
    }
    return this.props.children
  }
}
