import { z } from 'zod'

const phonePattern = /^\+?[0-9\s().-]{7,20}$/

export const enquirySchema = z.object({
  requestType: z.enum(['general', 'quote', 'sample', 'slab', 'consultation']),
  fullName: z.string().trim().min(2, 'Please enter your full name').max(120, 'Name is too long'),
  email: z.string().trim().min(1, 'Please enter your email address').email('Please enter a valid email address'),
  phone: z
    .string()
    .trim()
    .min(1, 'Please enter your phone number')
    .refine((v) => phonePattern.test(v) && v.replace(/\D/g, '').length >= 7 && v.replace(/\D/g, '').length <= 15, 'Please enter a valid phone number (7–15 digits, optional +country code)'),
  company: z.string().trim().max(120).optional().or(z.literal('')),
  city: z.string().trim().min(2, 'Please enter your city'),
  customerType: z.enum(['homeowner', 'architect', 'interior-designer', 'builder', 'contractor', 'dealer'], { message: 'Please choose the option that describes you' }),
  projectType: z.string().min(1, 'Please choose a project type'),
  material: z.string(),
  quantity: z.string().trim().max(120),
  finish: z.string(),
  message: z.string().trim().max(2000, 'Please keep your message under 2000 characters'),
  consent: z.literal(true, { message: 'Please confirm you agree to be contacted about this enquiry' }),
})

export type EnquiryFormValues = z.input<typeof enquirySchema>
