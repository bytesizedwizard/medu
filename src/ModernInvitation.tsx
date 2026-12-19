import { useCallback, useLayoutEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'
import type { Page } from './App'
import { CalendarActions } from './CalendarActions'
import { LANGS, type Lang, type Strings } from './i18n'
import { PageTurn } from './PageTurn'
import { modernCopy, type ModernCopy } from './modernCopy'
import type { Draft, RsvpFields, SubmissionStatus } from './pages'
import { RECEPTION_MAP_URL } from './reception'

interface Props {
  t: Strings
  lang: Lang
  setLang: (lang: Lang) => void
  page: Page
  switcher: ReactNode
  onOpen: () => void
  fields: RsvpFields
  setFields: (fields: RsvpFields) => void
  draft: Draft | null
  body: string
  setBody: (body: string) => void
  status: SubmissionStatus
  err: string
  website: string
  setWebsite: (value: string) => void
  onSend: (draft?: Draft) => Promise<boolean>
}

function Paisley() {
  return (
    <svg className="modern-paisley" viewBox="0 0 128 54" fill="none" stroke="currentColor" aria-hidden="true">
      <path d="M2 37h30m64 0h30M64 5v8m-4-4h8"/>
      {[false, true].map((mirror) => (
        <g key={String(mirror)} transform={mirror ? 'translate(128) scale(-1 1)' : undefined}>
          <path d="M60 44C36 53 24 27 47 15c-4 9 11 8 13 19 2 7-5 11-11 8-5-2-5-8-1-10 3-1 6 1 5 4"/>
          <path d="M35 42c-8-1-12-5-13-10 6-1 12 3 13 10Zm9 6c-5 4-11 4-15 1 3-4 10-5 15-1Z" fill="currentColor" stroke="none"/>
        </g>
      ))}
      <path d="m64 18 5 7-5 7-5-7Z" fill="currentColor"/>
    </svg>
  )
}

function SilkSetting() {
  return (
    <div className="modern-setting" aria-hidden="true">
      <div className="modern-silk" />
    </div>
  )
}

function Akshada() {
  const [particles] = useState(() => Array.from({ length: 100 }, () => {
    const palette = ['#ad7732', '#ca953f', '#b65968', '#8a516b', '#788457']
    return {
      colour: palette[Math.floor(Math.random() * palette.length)],
      x: 2 + Math.random() * 96,
      y: Math.random() * 100,
      speed: 15 + Math.random() * 17,
      delay: Math.random() * 35,
    }
  }))
  return (
    <div className="modern-akshada" aria-hidden="true">
      {particles.map(({ colour, x, y, speed, delay }, i) => (
        <span className={`modern-grain-track${i % 5 === 0 ? ' modern-petal' : ''}`} key={i} style={{
          left: `${x}%`,
          top: `${y}%`,
          animationDuration: `${speed}s`,
          animationDelay: `-${delay}s`,
        }}>
          <i style={{ backgroundColor: colour, animationDelay: `-${delay}s` }} />
        </span>
      ))}
    </div>
  )
}

function Welcome({ t, copy, onOpen, person, setPerson }: Pick<Props, 't' | 'onOpen'> & {
  copy: ModernCopy
  person: 0 | 1 | 2
  setPerson: (person: 0 | 1 | 2) => void
}) {
  if (person) {
    const first = person === 1
    return (
      <section className="modern-screen modern-person">
        <Paisley />
        <p className="modern-kicker">{first ? copy.bride : copy.groom}</p>
        <h1>{first ? t.n1 : t.n2}</h1>
        <p className="modern-bio">{first ? t.bio1 : t.bio2}</p>
        <ul className="modern-chips">{(first ? t.c1 : t.c2).split('|').map((chip) => <li key={chip}>{chip}</li>)}</ul>
        <div className="modern-actions">
          {first ? (
            <button type="button" className="modern-primary" onClick={() => setPerson(2)}>{t.meetOther} {t.n2} <span aria-hidden="true">→</span></button>
          ) : (
            <a className="modern-primary" href="#invite" onClick={onOpen}>{copy.open} <span aria-hidden="true">→</span></a>
          )}
          <button type="button" className="modern-secondary" onClick={() => setPerson(first ? 0 : 1)}>{t.back}</button>
        </div>
      </section>
    )
  }
  return (
    <section className="modern-screen modern-welcome">
      <div className="modern-cover-top">
        <p className="modern-invocation" lang="sa">॥ श्री गणेशाय नमः ॥</p>
        <Paisley />
        <p className="modern-kicker">{t.weddingReception}</p>
      </div>
      <p className="modern-welcome-text">{copy.welcome}</p>
      <h1><span className="modern-name">{t.n1}</span>{' '}<span className="modern-amp">&amp;</span>{' '}<span className="modern-name">{t.n2}</span></h1>
      <p className="modern-welcome-text">{copy.invitation}</p>
      <div className="modern-actions">
        <a className="modern-primary" href="#invite" onClick={onOpen}>{copy.open} <span aria-hidden="true">→</span></a>
        <button type="button" className="modern-secondary" onClick={() => setPerson(1)}>{t.nav1}</button>
      </div>
      <p className="modern-blessings" lang="mr">॥ श्री यमाई प्रसन्न ॥ &nbsp; ॥ श्री व्यंकटेश प्रसन्न ॥</p>
    </section>
  )
}

function Invitation({ t, copy, onHome }: Pick<Props, 't'> & { copy: ModernCopy; onHome: () => void }) {
  return (
    <section className="modern-screen modern-invitation">
      <div className="modern-invitation-heading">
        <Paisley />
        <p className="modern-kicker">{t.weddingReception}</p>
        <h1>{copy.reception}</h1>
        <p>{copy.receptionIntro}</p>
      </div>
      <dl className="modern-event">
        <div>
          <dt>{t.whenLabel}</dt>
          <dd>{t.rWhen}</dd>
        </div>
        <div>
          <dt>{t.whereLabel}</dt>
          <dd>{t.rWhere}</dd>
          <dd><a href={RECEPTION_MAP_URL} target="_blank" rel="noopener noreferrer">{t.map}</a></dd>
        </div>
      </dl>
      <p className="modern-parking">{t.park}</p>
      <div className="modern-actions">
        <p className="modern-reply">{t.reply}</p>
        <a className="modern-primary" href="#reception">{copy.respond} <span aria-hidden="true">→</span></a>
        <a className="modern-secondary" href="#us" onClick={onHome}>{t.back}</a>
      </div>
    </section>
  )
}

function Response({ t, copy, fields, setFields, body, setBody, status, err, website, setWebsite, onSend }: Props & { copy: ModernCopy }) {
  const [error, setError] = useState<'name' | 'attending' | ''>('')
  const submit = async (e: FormEvent) => {
    e.preventDefault()
    if (!fields.name.trim()) return setError('name')
    if (!fields.attending) return setError('attending')
    setError('')
    const saved = await onSend({
      name: fields.name.trim(),
      attending: fields.attending,
      guests: fields.attending === 'no' ? null : fields.guests,
    })
    if (saved) location.hash = '#message'
  }

  return (
    <section className="modern-screen modern-response modern-combined">
      <h1>{copy.rsvp}</h1>
      <p>{copy.rsvpIntro}</p>
      <form className="modern-form" onSubmit={submit} noValidate>
        <label htmlFor="modern-name">{t.name}</label>
        <input id="modern-name" type="text" autoComplete="name" maxLength={100} value={fields.name}
          onChange={(e) => { setFields({ ...fields, name: e.target.value }); setError('') }} />
        <label htmlFor="modern-attending">{t.can}</label>
        <select id="modern-attending" value={fields.attending} onChange={(e) => {
          const value = e.target.value
          if (value !== '' && value !== 'yes' && value !== 'maybe' && value !== 'no') return
          setFields({ ...fields, attending: value })
          setError('')
        }}>
          <option value="">{t.selectAttendance}</option>
          <option value="yes">{t.yes}</option>
          <option value="maybe">{t.maybe}</option>
          <option value="no">{t.no}</option>
        </select>
        {fields.attending !== 'no' && (
          <>
            <label htmlFor="modern-guests">{t.guests}</label>
            <select id="modern-guests" value={fields.guests} onChange={(e) => setFields({ ...fields, guests: Number(e.target.value) })}>
              {[1, 2, 3, 4, 5, 6].map((n) => <option key={n}>{n}</option>)}
            </select>
          </>
        )}
        <label htmlFor="modern-note">{t.note}</label>
        <textarea id="modern-note" rows={2} maxLength={1000} placeholder={t.greet} value={body} onChange={(e) => setBody(e.target.value)} />
        <div className="hp" aria-hidden="true">
          <input type="text" tabIndex={-1} autoComplete="off" name="website" value={website} onChange={(e) => setWebsite(e.target.value)} />
        </div>
        <p className="modern-error" role="alert">{error === 'name' ? t.errN : error === 'attending' ? t.errA : err}</p>
        <div className="modern-actions">
          <button className="modern-primary" type="submit" disabled={status === 'sending'}>{status === 'sending' ? t.sending : copy.send} <span aria-hidden="true">→</span></button>
          <a className="modern-secondary" href="#invite">{t.back}</a>
        </div>
      </form>
    </section>
  )
}

function Note({ t, copy, draft, body, setBody, status, err, website, setWebsite, onSend, onHome }: Props & { copy: ModernCopy; onHome: () => void }) {
  return (
    <section className="modern-screen modern-response">
      {!draft ? (
        <>
          <Paisley />
          <h1>{copy.note}</h1>
          <p className="modern-intro">{t.needRsvp}</p>
          <a className="modern-primary" href="#reception">{t.goRsvp} <span aria-hidden="true">→</span></a>
        </>
      ) : status === 'done' ? (
        <div className="modern-thanks">
          <div role="status">
            <Paisley />
            <h1>{t.thanks}, {draft.name}!</h1>
            <p>{draft.attending === 'no' ? copy.thanksNo : draft.attending === 'maybe' ? copy.thanksMaybe : copy.thanksYes}</p>
          </div>
          {draft.attending !== 'no' && <CalendarActions t={t} className="modern-primary" />}
          <a className="modern-secondary" href="#us" onClick={onHome}>{t.home}</a>
        </div>
      ) : (
        <>
          <h1>{copy.note}</h1>
          <form className="modern-form" onSubmit={(e) => { e.preventDefault(); onSend() }} noValidate>
            <label className="modern-question" htmlFor="modern-note">{t.note}</label>
            <p className="modern-greeting">{t.greet}</p>
            <textarea id="modern-note" rows={4} maxLength={1000} value={body} onChange={(e) => setBody(e.target.value)} />
            <div className="hp" aria-hidden="true">
              <input type="text" tabIndex={-1} autoComplete="off" name="website" value={website} onChange={(e) => setWebsite(e.target.value)} />
            </div>
            <p className="modern-error" role="alert">{err}</p>
            <div className="modern-actions">
              <button className="modern-primary" type="submit" disabled={status === 'sending'}>{status === 'sending' ? t.sending : copy.send} <span aria-hidden="true">→</span></button>
              <a className="modern-secondary" href="#reception">{t.back}</a>
            </div>
          </form>
        </>
      )}
    </section>
  )
}

export function ModernInvitation(props: Props) {
  const { t, lang, setLang, page, switcher } = props
  const copy = modernCopy[lang]
  const [person, setPerson] = useState<0 | 1 | 2>(0)
  const audioRef = useRef<HTMLAudioElement>(null)
  const startOnOpen = useRef(true)
  const [musicPlaying, setMusicPlaying] = useState(false)
  const [musicFailed, setMusicFailed] = useState(false)
  const pageOrder = page === 'us' ? person : { invite: 3, reception: 4, message: 5 }[page]
  const pageKey = page === 'us' ? `${page}-${person}` : page

  const playMusic = useCallback((audio: HTMLAudioElement, automatic = false) => {
    setMusicFailed(false)
    if (audio.error) audio.load()
    audio.volume = 0.25
    void audio.play().catch((error: unknown) => {
      if (audioRef.current !== audio) return
      if (error instanceof DOMException &&
          (error.name === 'AbortError' || (automatic && error.name === 'NotAllowedError'))) return
      setMusicFailed(true)
    })
  }, [])

  useLayoutEffect(() => {
    const audio = audioRef.current
    if (!audio) return
    playMusic(audio, true)
    return () => audio.pause()
  }, [playMusic])

  function toggleMusic() {
    const audio = audioRef.current
    if (!audio) return
    startOnOpen.current = false
    if (audio.paused) playMusic(audio)
    else audio.pause()
  }

  function openInvitation() {
    if (startOnOpen.current && audioRef.current) {
      startOnOpen.current = false
      if (audioRef.current.paused) playMusic(audioRef.current)
    }
    props.onOpen()
  }

  const musicAction = musicPlaying ? copy.pauseMusic : copy.playMusic

  return (
    <div className="modern">
      <SilkSetting />
      <Akshada />
      <audio ref={audioRef} src={`${import.meta.env.BASE_URL}reverie.m4a`} preload="none" loop
        onPlay={() => setMusicPlaying(true)} onPause={() => setMusicPlaying(false)}
        onError={() => { setMusicPlaying(false); setMusicFailed(true) }} />
      <header className="modern-header">
        {switcher}
        <button type="button" className="modern-music" aria-label={musicAction} title={musicAction} onClick={toggleMusic}>
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            {musicPlaying ? <path d="M9 5H6v14h3zM18 5h-3v14h3z" /> : <path d="m8 5 12 7-12 7z" />}
          </svg>
        </button>
        <div className="modern-languages" aria-label="Language">
          {LANGS.map((l) => <button key={l.code} type="button" lang={l.code} aria-pressed={lang === l.code} onClick={() => setLang(l.code)}>{l.label}</button>)}
        </div>
        <span className="modern-music-status" role="status">{musicFailed ? copy.musicFailed : ''}</span>
      </header>
      <main className="modern-main">
        <PageTurn page={pageKey} order={pageOrder} cover={pageOrder === 0}>
          {page === 'us' && <Welcome t={t} copy={copy} onOpen={openInvitation} person={person} setPerson={setPerson} />}
          {page === 'invite' && <Invitation t={t} copy={copy} onHome={() => setPerson(0)} />}
          {page === 'reception' && <Response {...props} copy={copy} />}
          {page === 'message' && <Note {...props} copy={copy} onHome={() => setPerson(0)} />}
        </PageTurn>
        {page === 'invite' && (
          <footer className="modern-music-credit" lang="en">
            <a href="https://www.scottbuckley.com.au/library/reverie/">Reverie by Scott Buckley</a>
            {' · '}
            <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>
            {' · AAC conversion'}
          </footer>
        )}
      </main>
    </div>
  )
}
