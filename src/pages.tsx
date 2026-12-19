import { useState } from 'react'
import { submitRsvp, isConfigured, type Attending } from './api'
import { Invocation, Toran, Zari } from './components'
import type { Lang, Strings } from './i18n'

export interface Draft {
  name: string
  attending: Attending
  guests: number | null
}

interface P {
  t: Strings
}

export function Us({ t }: P) {
  return (
    <section className="page on">
      <div className="hero">
        <Zari />
        <Toran />
        <Invocation />
        <div className="in">
          <h1>
            {t.n1} <span className="amp">&amp;</span> {t.n2}
          </h1>
          <p>{t.heroDate}</p>
          <a className="btn" href="#invite">{t.go}</a>
        </div>
        <Zari />
      </div>
      <div className="duo">
        {([1, 2] as const).map((i) => (
          <article className="person" key={i}>
            <div className="av" aria-hidden="true">{i === 1 ? 'M' : 'V'}</div>
            <h3>{i === 1 ? t.n1 : t.n2}</h3>
            <p className="role">{i === 1 ? t.role1 : t.role2}</p>
            <p>{i === 1 ? t.bio1 : t.bio2}</p>
            <ul className="chips">
              {(i === 1 ? t.c1 : t.c2).split('|').map((c) => <li key={c}>{c}</li>)}
            </ul>
          </article>
        ))}
      </div>
    </section>
  )
}

export function Invite({ t, opened, onOpen }: P & { opened: boolean; onOpen: () => void }) {
  return (
    <section className="page on">
      {!opened && (
        <>
          <p className="nudge">{t.prompt}</p>
          <button className="env" onClick={onOpen} aria-label={t.tap}>
            <span className="flap" />
            <span className="seal">M&amp;V</span>
            <span className="tap">{t.tap}</span>
            <span className="zari band" />
          </button>
        </>
      )}
      {opened && (
        <article className="card">
          <Zari />
          <Toran />
          <Invocation />
          <div className="in">
            <p className="sub">{t.with}</p>
            <h2>{t.n1} &amp; {t.n2}</h2>
            <p className="sub">{t.inv}</p>
            <div className="events">
              <div className="ev">
                <h3>{t.evR}</h3>
                <p>{t.rWhen}</p>
                <p>{t.rWhere}</p>
                <p className="sub">{t.park}</p>
                <a className="btn" href="https://maps.app.goo.gl/PpBBifztCjcCioj99" target="_blank" rel="noopener noreferrer">{t.map}</a>
                <a className="btn" href="#reception">{t.bR}</a>
              </div>
            </div>
            <p className="sub">{t.reply}</p>
          </div>
          <Zari />
        </article>
      )}
    </section>
  )
}

export function Reception({ t, draft, onNext }: P & { draft: Draft | null; onNext: (d: Draft) => void }) {
  const [name, setName] = useState(draft?.name ?? '')
  const [attending, setAttending] = useState<Attending | ''>(draft?.attending ?? '')
  const [guests, setGuests] = useState(draft?.guests ?? 1)
  const [err, setErr] = useState('')

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim()) return setErr(t.errN)
    if (!attending) return setErr(t.errA)
    setErr('')
    onNext({ name: name.trim(), attending, guests: attending === 'no' ? null : guests })
  }

  const options: [Attending, string][] = [['yes', t.yes], ['maybe', t.maybe], ['no', t.no]]

  return (
    <section className="page on">
      <h2>{t.nav4}</h2>
      <p className="sub">{t.rWhen}</p>
      <p className="sub">{t.rWhere}</p>
      <div className="rsvp">
        <Invocation />
        <form onSubmit={submit} noValidate>
          <label htmlFor="name">{t.name}</label>
          <input type="text" id="name" autoComplete="name" maxLength={100} value={name} onChange={(e) => setName(e.target.value)} />
          <fieldset>
            <legend>{t.can}</legend>
            {options.map(([v, label]) => (
              <label className="opt" key={v}>
                <input type="radio" name="attending" value={v} checked={attending === v} onChange={() => setAttending(v)} />
                <span>{label}</span>
              </label>
            ))}
          </fieldset>
          {attending !== 'no' && (
            <div>
              <label htmlFor="guests">{t.guests}</label>
              <select id="guests" value={guests} onChange={(e) => setGuests(Number(e.target.value))}>
                {[1, 2, 3, 4, 5, 6].map((n) => <option key={n}>{n}</option>)}
              </select>
            </div>
          )}
          <p className="err" role="alert">{err}</p>
          <button className="btn" type="submit">{t.next}</button>
        </form>
      </div>
    </section>
  )
}

export function Message({ t, lang, draft, body, setBody }: P & { lang: Lang; draft: Draft | null; body: string; setBody: (b: string) => void }) {
  const [status, setStatus] = useState<'idle' | 'sending' | 'done'>('idle')
  const [err, setErr] = useState('')
  const [website, setWebsite] = useState('')

  if (!draft) {
    return (
      <section className="page on">
        <h2>{t.nav5}</h2>
        <div className="rsvp">
          <Invocation />
          <div className="done">
            <p>{t.needRsvp}</p>
            <a className="btn" href="#reception">{t.goRsvp}</a>
          </div>
        </div>
      </section>
    )
  }

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!isConfigured) return setErr(t.errNotReady)
    setErr('')
    setStatus('sending')
    const text = body.trim()
    try {
      await submitRsvp({ ...draft, note: text ? `${t.greet}\n\n${text}` : '', lang, website })
      setStatus('done')
    } catch {
      setErr(t.errSend)
      setStatus('idle')
    }
  }

  return (
    <section className="page on">
      <h2>{t.nav5}</h2>
      <div className="rsvp">
        <Invocation />
        {status === 'done' ? (
          <div className="done">
            <h3>{t.thanks}, {draft.name}!</h3>
            <p>{draft.attending === 'no' ? t.okNo : t.okYes}</p>
          </div>
        ) : (
          <form onSubmit={submit} noValidate>
            <label htmlFor="note">{t.note}</label>
            <p className="sub">{t.greet}</p>
            <textarea id="note" rows={8} maxLength={1000} value={body} onChange={(e) => setBody(e.target.value)} />
            <div className="hp" aria-hidden="true">
              <input type="text" tabIndex={-1} autoComplete="off" name="website" value={website} onChange={(e) => setWebsite(e.target.value)} />
            </div>
            <p className="err" role="alert">{err}</p>
            <div className="acts">
              <a className="btn alt" href="#reception">{t.back}</a>
              <button className="btn" type="submit" disabled={status === 'sending'}>
                {status === 'sending' ? t.sending : t.send}
              </button>
            </div>
          </form>
        )}
      </div>
    </section>
  )
}
