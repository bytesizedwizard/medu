import type { Strings } from './i18n'

export const RECEPTION_MAP_URL = 'https://maps.app.goo.gl/PpBBifztCjcCioj99'

const start = new Date('2027-02-03T18:30:00+05:30')
const timeZone = 'Asia/Kolkata'
const encoder = new TextEncoder()

const calendarDate = (date: Date) => date.toISOString().replace(/[-:]|\.\d{3}/g, '')
const calendarText = (text: string) => text.replace(/\\/g, '\\\\').replace(/\r\n|\r|\n/g, '\\n').replace(/[;,]/g, '\\$&')

function foldLine(line: string) {
  let folded = ''
  let bytes = 0
  for (const char of line) {
    const size = encoder.encode(char).length
    if (bytes + size > 75) {
      folded += '\r\n '
      bytes = 1
    }
    folded += char
    bytes += size
  }
  return folded
}

export function receptionCalendar(t: Strings, now = new Date()) {
  const title = `${t.n1} & ${t.n2}: ${t.weddingReception}`
  const description = `${t.rWhen}\n${t.park}\n${t.map}: ${RECEPTION_MAP_URL}`
  const date = calendarDate(start)
  const google = new URL('https://calendar.google.com/calendar/render')
  // Google requires both date fields; a zero-length draft represents the published start only.
  google.search = new URLSearchParams({
    action: 'TEMPLATE',
    text: title,
    dates: `${date}/${date}`,
    ctz: timeZone,
    details: description,
    location: t.rWhere,
  }).toString()

  const ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Medu//Wedding Reception//EN',
    'BEGIN:VEVENT',
    'UID:reception-20270203@bytesizedwizard.github.io',
    `DTSTAMP:${calendarDate(now)}`,
    `DTSTART:${date}`,
    `SUMMARY:${calendarText(title)}`,
    `LOCATION:${calendarText(t.rWhere)}`,
    `DESCRIPTION:${calendarText(description)}`,
    `URL:${RECEPTION_MAP_URL}`,
    'END:VEVENT',
    'END:VCALENDAR',
    '',
  ].map(foldLine).join('\r\n')

  return { google: google.href, ics }
}
