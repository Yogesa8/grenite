import { createContext, lazy, Suspense, useCallback, useContext, useMemo, useState, type ReactNode } from 'react'
import type { EnquiryItem, RequestType } from '../types'

export interface EnquiryPrefill {
  requestType?: RequestType
  items?: EnquiryItem[]
  material?: string
  finish?: string
  projectType?: string
  quantity?: string
  message?: string
}

interface EnquiryApi {
  openEnquiry: (prefill?: EnquiryPrefill) => void
  closeEnquiry: () => void
}

const EnquiryContext = createContext<EnquiryApi>({ openEnquiry: () => {}, closeEnquiry: () => {} })

const EnquiryModal = lazy(() => import('../components/forms/EnquiryModal'))

export function EnquiryProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<{ open: boolean; prefill: EnquiryPrefill; key: number }>({ open: false, prefill: {}, key: 0 })

  const openEnquiry = useCallback((prefill: EnquiryPrefill = {}) => setState((s) => ({ open: true, prefill, key: s.key + 1 })), [])
  const closeEnquiry = useCallback(() => setState((s) => ({ ...s, open: false })), [])
  const api = useMemo(() => ({ openEnquiry, closeEnquiry }), [openEnquiry, closeEnquiry])

  return (
    <EnquiryContext.Provider value={api}>
      {children}
      {state.key > 0 && (
        <Suspense fallback={null}>
          <EnquiryModal key={state.key} open={state.open} prefill={state.prefill} onClose={closeEnquiry} />
        </Suspense>
      )}
    </EnquiryContext.Provider>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export const useEnquiry = () => useContext(EnquiryContext)
