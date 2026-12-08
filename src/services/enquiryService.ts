import type { Enquiry, StoredEnquiry } from '../types'
import { postJson } from './api'

// Enquiry service abstraction.
// • Demonstration mode (default): enquiries are saved ONLY in this browser's localStorage.
//   Nothing is sent to anyone, and the UI says so explicitly.
// • Live mode: set VITE_ENQUIRY_API_URL to POST enquiries to your backend instead.

export type SubmissionResult =
  | { mode: 'demo'; reference: string; storedLocally: true }
  | { mode: 'live'; reference: string }

export interface EnquiryService {
  submit(enquiry: Enquiry, signal?: AbortSignal): Promise<SubmissionResult>
}

export const DEMO_ENQUIRIES_KEY = 'terrastone:demo-enquiries'

function makeReference() {
  const d = new Date()
  const stamp = `${d.getFullYear().toString().slice(2)}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`
  const rand = Math.random().toString(36).slice(2, 6).toUpperCase()
  return `DEMO-${stamp}-${rand}`
}

export function readDemoEnquiries(): StoredEnquiry[] {
  try {
    const raw = localStorage.getItem(DEMO_ENQUIRIES_KEY)
    return raw ? (JSON.parse(raw) as StoredEnquiry[]) : []
  } catch {
    return []
  }
}

export const demoEnquiryService: EnquiryService = {
  async submit(enquiry) {
    // Small delay so loading and duplicate-submission states are visible and testable.
    await new Promise((r) => setTimeout(r, 650))
    const reference = makeReference()
    const stored: StoredEnquiry = { ...enquiry, reference, createdAt: new Date().toISOString(), demonstration: true }
    try {
      const list = readDemoEnquiries()
      list.unshift(stored)
      localStorage.setItem(DEMO_ENQUIRIES_KEY, JSON.stringify(list.slice(0, 50)))
    } catch {
      throw new Error('Your browser blocked local storage, so the demonstration enquiry could not be saved.')
    }
    return { mode: 'demo', reference, storedLocally: true }
  },
}

export const liveEnquiryService = (url: string): EnquiryService => ({
  async submit(enquiry, signal) {
    const res = await postJson<{ reference?: string; id?: string }>(url, enquiry, signal)
    return { mode: 'live', reference: res.reference ?? res.id ?? '' }
  },
})

const liveUrl = import.meta.env.VITE_ENQUIRY_API_URL as string | undefined

export const enquiryService: EnquiryService = liveUrl ? liveEnquiryService(liveUrl) : demoEnquiryService
