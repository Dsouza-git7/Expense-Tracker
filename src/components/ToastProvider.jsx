import { useCallback, useEffect, useRef, useState } from 'react'
import { ToastContext } from '../context/toastContext'

const TOAST_DURATION_MS = 3000

export default function ToastProvider({ children }) {
  const [toast, setToast] = useState(null)
  const timerRef = useRef(null)

  const dismissToast = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current)
      timerRef.current = null
    }
    setToast(null)
  }, [])

  const showToast = useCallback((message, options = {}) => {
    if (timerRef.current) {
      clearTimeout(timerRef.current)
    }

    const id = Date.now()
    setToast({
      id,
      message,
      actionLabel: options.actionLabel ?? null,
      onAction: options.onAction ?? null,
    })

    timerRef.current = setTimeout(() => {
      setToast(null)
      timerRef.current = null
    }, TOAST_DURATION_MS)
  }, [])

  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current)
      }
    }
  }, [])

  function handleActionClick() {
    if (toast?.onAction) {
      toast.onAction()
    }
    dismissToast()
  }

  return (
    <ToastContext.Provider value={{ showToast, dismissToast }}>
      {children}

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="pointer-events-none fixed inset-x-0 bottom-20 z-50 flex justify-center px-page-margin md:inset-x-auto md:right-6 md:bottom-6 md:justify-end md:px-0"
        >
          <div className="pointer-events-auto flex w-full max-w-sm items-center justify-between gap-gutter-md rounded-xl bg-light-inverse-surface px-gutter-lg py-gutter-md text-light-inverse-on-surface shadow-lg">
            <span className="font-body text-body-md">{toast.message}</span>

            <div className="flex shrink-0 items-center gap-gutter-sm">
              {toast.actionLabel && toast.onAction && (
                <button
                  type="button"
                  onClick={handleActionClick}
                  className="rounded-md px-gutter-sm py-gutter-xs font-label text-label-lg text-light-inverse-primary transition-opacity duration-state-change ease-state-change hover:opacity-80 active:scale-95"
                >
                  {toast.actionLabel}
                </button>
              )}
              <button
                type="button"
                onClick={dismissToast}
                aria-label="Dismiss notification"
                className="inline-flex h-7 w-7 items-center justify-center rounded-full text-light-inverse-on-surface/80 transition-colors duration-state-change ease-state-change hover:bg-white/10"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  close
                </span>
              </button>
            </div>
          </div>
        </div>
      )}
    </ToastContext.Provider>
  )
}
