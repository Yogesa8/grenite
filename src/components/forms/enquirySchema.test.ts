import { describe, expect, it } from 'vitest'
import { enquirySchema } from './enquirySchema'

const valid = {
  requestType: 'quote',
  fullName: 'Alex Stone',
  email: 'alex@example.com',
  phone: '+44 20 7946 0000',
  company: '',
  city: 'London',
  customerType: 'architect',
  projectType: 'Kitchen',
  material: 'Marble',
  quantity: '2 slabs',
  finish: 'Honed',
  message: '',
  consent: true,
}

const errorsFor = (data: unknown) => {
  const r = enquirySchema.safeParse(data)
  return r.success ? {} : Object.fromEntries(r.error.issues.map((i) => [i.path.join('.'), i.message]))
}

describe('enquirySchema', () => {
  it('accepts a complete enquiry', () => {
    expect(enquirySchema.safeParse(valid).success).toBe(true)
  })

  it('requires name, email, phone, city, customer type, project type and consent', () => {
    const e = errorsFor({ ...valid, fullName: '', email: '', phone: '', city: '', customerType: '', projectType: '', consent: false })
    expect(Object.keys(e).sort()).toEqual(['city', 'consent', 'customerType', 'email', 'fullName', 'phone', 'projectType'])
  })

  it('validates email format', () => {
    expect(errorsFor({ ...valid, email: 'not-an-email' }).email).toMatch(/valid email/)
  })

  it.each([
    ['12345', false],
    ['+44 20 7946 0000', true],
    ['(020) 7946-0000', true],
    ['phone me', false],
    ['+1234567890123456', false],
  ])('phone %s valid=%s', (phone, ok) => {
    expect(Boolean(errorsFor({ ...valid, phone }).phone)).toBe(!ok)
  })
})
