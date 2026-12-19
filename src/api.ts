export type Attending = 'yes' | 'maybe' | 'no'

export interface Rsvp {
  name: string
  attending: Attending
  guests: number | null
  note: string
  lang: string
  website: string // honeypot, must stay empty
}

const ENDPOINT = (import.meta.env.VITE_RSVP_ENDPOINT as string | undefined)?.trim()

export const isConfigured = Boolean(ENDPOINT)

export async function submitRsvp(rsvp: Rsvp): Promise<void> {
  if (!ENDPOINT) throw new Error('not-configured')
  // text/plain keeps this a "simple" request, so Apps Script needs no CORS preflight.
  const res = await fetch(ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify(rsvp),
  })
  const data = (await res.json()) as { ok?: boolean }
  if (!data.ok) throw new Error('rejected')
}
