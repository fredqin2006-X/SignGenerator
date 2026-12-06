import {
  useCallback, useEffect, useRef, useState,
} from 'react'

import {
  X,
} from 'lucide-react'

export interface ToastOptions {
  action?: { label: string; onClick: () => void }
  /** 毫秒，默认 5 秒。 */
  duration?: number
  tone?: 'default' | 'error'
}

interface ToastState extends ToastOptions {
  id: number
  message: string
}

/** 底部提示条：一次只显示一条，新的替换旧的。 */
export function useToast() {
  const [toast, setToast] = useState<ToastState | null>(null)
  const counter = useRef(0)
  const show = useCallback((message: string, options: ToastOptions = {
  }) => {
    counter.current += 1
    setToast({
      id: counter.current, message, ...options,
    })
  }, [])
  const dismiss = useCallback(() => setToast(null), [])
  return {
    toast, show, dismiss,
  }
}

export function Toast({
  toast, onDismiss,
}: { toast: ToastState | null; onDismiss: () => void }) {
  useEffect(() => {
    if (!toast) {return}
    const timer = setTimeout(onDismiss, toast.duration ?? 5000)
    return () => clearTimeout(timer)
  }, [toast, onDismiss])
  return <div
    role="status"
    aria-live="polite"
    className="pointer-events-none fixed inset-x-0 bottom-4 z-[60] flex justify-center px-4 max-md:bottom-[calc(1rem+env(safe-area-inset-bottom))]"
  >
    {toast && <div
      key={toast.id}
      className={`pointer-events-auto flex max-w-md items-center gap-3 rounded-lg border px-3.5 py-2 text-[13px] shadow-lg ${toast.tone === 'error' ? 'border-destructive/40 bg-background text-destructive' : 'border-transparent bg-foreground text-background'}`}
    >
      <span className="min-w-0 flex-1">{toast.message}</span>
      {toast.action && <button
        type="button"
        onClick={() => {
          toast.action?.onClick()
          onDismiss()
        }}
        className="shrink-0 rounded px-1.5 py-0.5 font-semibold underline underline-offset-2 hover:opacity-80"
      >
        {toast.action.label}
      </button>}
      <button type="button" onClick={onDismiss} aria-label="关闭提示" className="shrink-0 opacity-70 hover:opacity-100">
        <X className="size-3.5" />
      </button>
    </div>}
  </div>
}
