import {
  Component, memo, useEffect, useRef, useState, type ErrorInfo, type ReactNode,
} from 'react'

import {
  SignSvg,
} from '@/generators/generator'
import type {
  Sign,
} from '@/lib/types'
import {
  cn,
} from '@/lib/utils'

const NO_ROAD_SIGNS: Sign[] = []

interface SignThumbnailProps {
  sign: Sign
  roadSignList?: Sign[]
  className?: string
  /** 滚动到可见区域才渲染（长列表、模板库用）。 */
  lazy?: boolean
}

interface ThumbnailBoundaryState {
  failed: boolean
}

class ThumbnailBoundary extends Component<{ children: ReactNode }, ThumbnailBoundaryState> {
  state: ThumbnailBoundaryState = {
    failed: false,
  }

  static getDerivedStateFromError() {
    return {
      failed: true,
    }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('标志缩略图渲染失败', error, info)
  }

  render() {
    return this.state.failed ? null : this.props.children
  }
}

function roadSignListEqual(previous: Sign[], next: Sign[]) {
  if (previous === next) {return true}
  if (previous.length !== next.length) {return false}
  return previous.every((sign, index) => {
    const other = next[index]
    if (sign === other) {return true}
    return sign.id === other.id
      && sign.code === other.code
      && sign.name === other.name
      && sign.urbanRoadName === other.urbanRoadName
      && sign.urbanRoadStyle === other.urbanRoadStyle
      && sign.urbanLeftDirection === other.urbanLeftDirection
      && sign.urbanRightDirection === other.urbanRightDirection
  })
}

function SignThumbnailBase({
  sign, roadSignList = NO_ROAD_SIGNS, className, lazy = false,
}: SignThumbnailProps) {
  const ref = useRef<HTMLSpanElement>(null)
  const [visible, setVisible] = useState(!lazy)
  useEffect(() => {
    if (visible || !ref.current) {return}
    const observer = new IntersectionObserver((entries) => {
      if (entries.some(entry => entry.isIntersecting)) {
        setVisible(true)
        observer.disconnect()
      }
    }, {
      rootMargin: '200px',
    })
    observer.observe(ref.current)
    return () => observer.disconnect()
  }, [visible])
  return (
    <span
      ref={ref}
      aria-hidden="true"
      className={cn(
        'flex h-9 w-10 shrink-0 items-center justify-center overflow-hidden rounded border border-border/70 bg-muted/40 [&>svg]:block [&>svg]:h-full [&>svg]:w-full',
        className,
      )}
    >
      {visible && <ThumbnailBoundary key={JSON.stringify(sign)}>
        <SignSvg sign={sign} roadSignList={roadSignList} />
      </ThumbnailBoundary>}
    </span>
  )
}

export const SignThumbnail = memo(SignThumbnailBase, (previous, next) =>
  previous.sign === next.sign
  && previous.className === next.className
  && previous.lazy === next.lazy
  && roadSignListEqual(previous.roadSignList ?? NO_ROAD_SIGNS, next.roadSignList ?? NO_ROAD_SIGNS))
