import { useEffect, useState } from 'react'
import { LANGS, T, type Lang } from './i18n'
import { Invite, Message, Reception, Us, type Draft } from './pages'

const PAGES = ['us', 'invite', 'reception', 'message'] as const
type Page = (typeof PAGES)[number]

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

  return (
    <>
      <header>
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
          <Reception t={t} draft={draft} onNext={(d) => { setDraft(d); location.hash = '#message' }} />
        )}
        {page === 'message' && <Message t={t} lang={lang} draft={draft} body={body} setBody={setBody} />}
      </main>
    </>
  )
}
