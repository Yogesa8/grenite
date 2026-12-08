import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Check, Info, X } from 'lucide-react'
import { Link } from 'react-router-dom'

interface Toast {
  id: number
  message: string
  tone: 'success' | 'info'
  action?: { label: string; to: string }
}

interface ToastApi {
  notify: (message: string, opts?: { tone?: Toast['tone']; action?: Toast['action'] }) => void
}

const ToastContext = createContext<ToastApi>({ notify: () => {} })

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([])
  const counter = useRef(0)

  const dismiss = useCallback((id: number) => setToasts((t) => t.filter((x) => x.id !== id)), [])

  const notify = useCallback<ToastApi['notify']>(
    (message, opts = {}) => {
      const id = ++counter.current
      setToasts((t) => [...t.slice(-2), { id, message, tone: opts.tone ?? 'success', action: opts.action }])
      window.setTimeout(() => dismiss(id), 4200)
    },
    [dismiss],
  )

  return (
    <ToastContext.Provider value={{ notify }}>
      {children}
      <div className="pointer-events-none fixed inset-x-0 bottom-4 z-[90] flex flex-col items-center gap-2 px-4 sm:bottom-6 sm:items-end sm:pr-6" role="status" aria-live="polite">
        <AnimatePresence initial={false}>
          {toasts.map((t) => (
            <motion.div
              key={t.id}
              layout
              initial={{ opacity: 0, y: 16, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, transition: { duration: 0.18 } }}
              className="pointer-events-auto flex max-w-sm items-center gap-3 border border-ink/80 bg-ivory px-4 py-3 text-sm text-ink shadow-[4px_4px_0_rgba(40,40,36,0.12)]"
            >
              <span className={t.tone === 'success' ? 'text-terracotta' : 'text-olive'} aria-hidden>
                {t.tone === 'success' ? <Check size={16} /> : <Info size={16} />}
              </span>
              <span className="flex-1">{t.message}</span>
              {t.action && (
                <Link to={t.action.to} className="link-underline whitespace-nowrap text-xs font-semibold uppercase tracking-[0.14em]" onClick={() => dismiss(t.id)}>
                  {t.action.label}
                </Link>
              )}
              <button type="button" onClick={() => dismiss(t.id)} className="-mr-1 p-1 text-graphite hover:text-ink" aria-label="Dismiss notification">
                <X size={14} />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export const useToast = () => useContext(ToastContext)
