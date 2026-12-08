import { postJson } from './api'

// Newsletter subscription. In demonstration mode the address is kept only in localStorage.
export const DEMO_NEWSLETTER_KEY = 'terrastone:demo-newsletter'

export type NewsletterResult = { mode: 'demo' } | { mode: 'live' }

const liveUrl = import.meta.env.VITE_NEWSLETTER_API_URL as string | undefined

export async function subscribe(email: string): Promise<NewsletterResult> {
  if (liveUrl) {
    await postJson(liveUrl, { email })
    return { mode: 'live' }
  }
  await new Promise((r) => setTimeout(r, 450))
  try {
    const list = JSON.parse(localStorage.getItem(DEMO_NEWSLETTER_KEY) ?? '[]') as string[]
    if (!list.includes(email)) list.push(email)
    localStorage.setItem(DEMO_NEWSLETTER_KEY, JSON.stringify(list))
  } catch {
    throw new Error('Local storage is unavailable in this browser.')
  }
  return { mode: 'demo' }
}
