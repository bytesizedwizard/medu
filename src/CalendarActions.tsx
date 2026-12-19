import type { Strings } from './i18n'
import { receptionCalendar } from './reception'

export function CalendarActions({ t, className }: { t: Strings; className: string }) {
  const { google, ics } = receptionCalendar(t)

  return (
    <details className="calendar-actions">
      <summary className={className}>{t.addToCalendar} <span aria-hidden="true">▾</span></summary>
      <div className="calendar-options">
        <a href={google} target="_blank" rel="noopener noreferrer">Google Calendar</a>
        <a href={`data:text/calendar;charset=utf-8,${encodeURIComponent(ics)}`} download="wedding-reception.ics">
          {t.downloadCalendar}
        </a>
      </div>
    </details>
  )
}
