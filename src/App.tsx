import { useEffect, useState } from 'react'
import { flushSync } from 'react-dom'
import { isConfigured, submitRsvp } from './api'
import { LANGS, T, type Lang } from './i18n'
import { ModernInvitation } from './ModernInvitation'
import { Invite, Message, Reception, Us, type Draft, type RsvpFields, type SubmissionStatus } from './pages'
import './modern.css'

const PAGES = ['us', 'invite', 'reception', 'message'] as const
export type Page = (typeof PAGES)[number]

const readPage = (): Page => {
  const h = location.hash.slice(1) as Page
  return PAGES.includes(h) ? h : 'us'
}

const readLang = (): Lang => {
  try {
    const l = localStorage.getItem('lang') as Lang | null
    if (l && l in T) return l
  } catch { /* storage unavailable */ }
  return 'en'
}

export default function App() {
  const [page, setPage] = useState<Page>(readPage)
  const [lang, setLang] = useState<Lang>(readLang)
  const [opened, setOpened] = useState(false)
  const [draft, setDraft] = useState<Draft | null>(null)
  const [body, setBody] = useState('')
  const [fields, setFields] = useState<RsvpFields>({ name: '', attending: '', guests: 1 })
  const [status, setStatus] = useState<SubmissionStatus>('idle')
  const [err, setErr] = useState('')
  const [website, setWebsite] = useState('')
  const [design, setDesign] = useState<'classic' | 'modern'>('classic')
  const t = T[lang]

  useEffect(() => {
    const onHash = () => {
      setPage(readPage())
      window.scrollTo(0, 0)
    }
    addEventListener('hashchange', onHash)
    return () => removeEventListener('hashchange', onHash)
  }, [])

  useEffect(() => {
    document.documentElement.lang = lang
    document.title = t.title
    try { localStorage.setItem('lang', lang) } catch { /* ignore */ }
  }, [lang, t.title])

  const nav: [Page, string][] = [['us', t.nav1], ['invite', t.nav2], ['reception', t.nav4], ['message', t.nav5]]

  const next = (d: Draft) => {
    setDraft(d)
    if (status !== 'sending') setStatus('idle')
    setErr('')
    location.hash = '#message'
  }

  const send = async (updatedDraft?: Draft): Promise<boolean> => {
    const submission = updatedDraft ?? draft
    if (!submission || status === 'sending') return false
    if (updatedDraft) setDraft(updatedDraft)
    if (!isConfigured) {
      setErr(t.errNotReady)
      return false
    }
    setErr('')
    setStatus('sending')
    const text = body.trim()
    try {
      await submitRsvp({ ...submission, note: text ? `${t.greet}\n\n${text}` : '', lang, website })
      setStatus('done')
      return true
    } catch {
      setErr(t.errSend)
      setStatus('idle')
      return false
    }
  }

  const selectModern = () => {
    // Keep the first playback attempt within the user's click handler.
    flushSync(() => setDesign('modern'))
  }

  const switcher = (
    <div className="design-switch" role="group" aria-label={t.design}>
      <button type="button" aria-pressed={design === 'classic'} onClick={() => setDesign('classic')}>{t.classic}</button>
      <button type="button" aria-pressed={design === 'modern'} onClick={selectModern}>{t.modern}</button>
    </div>
  )

  if (design === 'modern') {
    return <ModernInvitation
      t={t} lang={lang} setLang={setLang} page={page} switcher={switcher}
      onOpen={() => setOpened(true)} fields={fields} setFields={setFields}
      draft={draft} body={body} setBody={setBody} status={status}
      err={err} website={website} setWebsite={setWebsite} onSend={send}
    />
  }

  return (
    <>
      <header>
        {switcher}
        <div className="langs">
          {LANGS.map((l) => (
            <button key={l.code} aria-pressed={lang === l.code} onClick={() => setLang(l.code)}>{l.label}</button>
          ))}
        </div>
        <nav aria-label="Pages">
          {nav.map(([p, label]) => (
            <a key={p} href={`#${p}`} aria-current={page === p ? 'page' : undefined} className={p === 'invite' && !opened ? 'new' : undefined}>
              {label}
            </a>
          ))}
        </nav>
      </header>
      <main>
        {page === 'us' && <Us t={t} />}
        {page === 'invite' && <Invite t={t} opened={opened} onOpen={() => setOpened(true)} />}
        {page === 'reception' && (
          <Reception t={t} fields={fields} setFields={setFields} onNext={next} />
        )}
        {page === 'message' && <Message t={t} draft={draft} body={body} setBody={setBody}
          status={status} err={err} website={website} setWebsite={setWebsite} onSend={send} />}
      </main>
    </>
  )
}
