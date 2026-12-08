import { beforeEach, describe, expect, it } from 'vitest'
import { DEMO_ENQUIRIES_KEY, demoEnquiryService, readDemoEnquiries } from './enquiryService'
import type { Enquiry } from '../types'

const enquiry: Enquiry = {
  requestType: 'sample',
  fullName: 'Sam Example',
  email: 'sam@example.com',
  phone: '+44 7700 900000',
  city: 'Leeds',
  customerType: 'homeowner',
  projectType: 'Bathroom',
  material: 'Marble',
  items: [{ kind: 'product', slug: 'carrara-white', name: 'Carrara White', finish: 'honed' }],
  quantity: '3 samples',
  finish: 'Honed',
  message: 'Hello',
  consent: true,
}

describe('demoEnquiryService', () => {
  beforeEach(() => localStorage.clear())

  it('stores enquiries locally and reports demonstration mode (never claims delivery)', async () => {
    const res = await demoEnquiryService.submit(enquiry)
    expect(res.mode).toBe('demo')
    expect(res.reference).toMatch(/^DEMO-\d{6}-[A-Z0-9]{4}$/)
    const stored = readDemoEnquiries()
    expect(stored).toHaveLength(1)
    expect(stored[0]).toMatchObject({ fullName: 'Sam Example', demonstration: true, reference: res.reference })
    expect(JSON.parse(localStorage.getItem(DEMO_ENQUIRIES_KEY) ?? '[]')).toHaveLength(1)
  })

  it('keeps newest first', async () => {
    await demoEnquiryService.submit(enquiry)
    await demoEnquiryService.submit({ ...enquiry, fullName: 'Second' })
    expect(readDemoEnquiries()[0].fullName).toBe('Second')
  })
})
