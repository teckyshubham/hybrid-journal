// STEP 4: The screen. One column, one primary action, nothing extra.
import { useCallback, useEffect, useRef, useState } from 'react'
import type { User } from 'firebase/auth'
import { watchUser } from './firebase'
import { MODES, parseReflection, type Mode } from './modes'
import { addNote, deleteNote, MAX_NOTE_LENGTH, restoreNote, saveReflection, watchNotes, type Note } from './notes'
import { CloudIcon, DeviceIcon, LockIcon, SparkIcon, TrashIcon } from './icons'
import type { AIResult } from './ai'

// The AI library is large, so it is downloaded only when needed (or while the page is idle).
const loadAI = () => import('./ai')

const dayFmt = new Intl.DateTimeFormat(undefined, { weekday: 'long', day: 'numeric', month: 'long' })
const timeFmt = new Intl.DateTimeFormat(undefined, { hour: 'numeric', minute: '2-digit' })
const PATTERN_WINDOW = 7

function readMode(): Mode {
  try {
    const m = localStorage.getItem('mode')
    if (m === 'private' || m === 'hybrid' || m === 'cloud') return m
  } catch {
    /* storage blocked: use the default */
  }
  return 'hybrid'
}

interface Toast {
  message: string
  action?: { label: string; run: () => void }
}

function Source({ source }: { source?: string }) {
  if (source !== 'on_device' && source !== 'in_cloud') return null
  const device = source === 'on_device'
  return (
    <span className={`source ${device ? 'is-device' : 'is-cloud'}`}>
      {device ? <DeviceIcon /> : <CloudIcon />}
      {device ? 'On this device' : 'In the cloud'}
    </span>
  )
}

function Reflection({ text, source }: { text: string; source?: string }) {
  const r = parseReflection(text)
  return (
    <div className="reflection">
      {r ? (
        <>
          {r.summary && <p className="reflection-summary">{r.summary}</p>}
          {r.question && <p className="reflection-question">{r.question}</p>}
          <div className="reflection-meta">
            {r.mood && <span className="mood">{r.mood}</span>}
            {r.tags.map((t) => <span key={t} className="tag">{t}</span>)}
            <Source source={source} />
          </div>
        </>
      ) : (
        <>
          <p className="reflection-summary">{text}</p>
          <div className="reflection-meta"><Source source={source} /></div>
        </>
      )}
    </div>
  )
}

export default function App() {
  const [user, setUser] = useState<User | null>(null)
  const [notes, setNotes] = useState<Note[] | null>(null)
  const [draft, setDraft] = useState('')
  const [mode, setMode] = useState<Mode>(readMode)
  const [busy, setBusy] = useState<ReadonlySet<string>>(new Set())
  const [patterns, setPatterns] = useState<(AIResult & { count: number }) | null>(null)
  const [toast, setToast] = useState<Toast | null>(null)
  const [fatal, setFatal] = useState('')
  const [today] = useState(() => dayFmt.format(new Date()))
  const editor = useRef<HTMLTextAreaElement>(null)

  // Sign in, then listen to this user's entries.
  useEffect(() => watchUser(setUser, () => setFatal('We couldn’t sign you in. Check your connection and refresh.')), [])
  useEffect(() => {
    if (!user) return
    return watchNotes(user.uid, setNotes, () => setFatal('We couldn’t load your journal. Please refresh.'))
  }, [user])

  // Download the AI code in the background once the page is idle.
  useEffect(() => {
    const idle = window.requestIdleCallback ?? ((cb: () => void) => window.setTimeout(cb, 1500))
    idle(() => void loadAI())
  }, [])

  useEffect(() => {
    try {
      localStorage.setItem('mode', mode)
    } catch {
      /* ignore */
    }
  }, [mode])

  // Let the writing area grow with the text.
  useEffect(() => {
    const el = editor.current
    if (!el) return
    el.style.height = 'auto'
    el.style.height = `${el.scrollHeight}px`
  }, [draft])

  // Hide the toast after a few seconds.
  useEffect(() => {
    if (!toast) return
    const t = window.setTimeout(() => setToast(null), 6000)
    return () => window.clearTimeout(t)
  }, [toast])

  // Tracks several jobs at once, so two reflections can run side by side.
  const track = useCallback(async (id: string, job: () => Promise<void>) => {
    setBusy((s) => new Set(s).add(id))
    try {
      await job()
    } catch (e) {
      setToast({ message: e instanceof Error ? e.message : 'Something went wrong. Please try again.' })
    } finally {
      setBusy((s) => {
        const next = new Set(s)
        next.delete(id)
        return next
      })
    }
  }, [])

  const list = notes ?? []
  const text = draft.trim()
  // Saving never blocks: Firestore queues writes, so you can save again right away.
  const canSave = !!user && text.length > 0

  function save() {
    if (!canSave || !user) return
    setDraft('')
    void track(`save-${Date.now()}`, async () => {
      try {
        await addNote(user.uid, text)
      } catch {
        setDraft((d) => d || text) // give the words back so nothing is lost
        throw new Error('Your entry wasn’t saved. Please try again.')
      }
    })
  }

  function reflect(note: Note) {
    if (!user) return
    void track(note.id, async () => {
      const { reflectOnEntry } = await loadAI()
      const r = await reflectOnEntry(note.text, mode)
      // Don't wait for the server: Firestore shows the change instantly and syncs it
      // when online, so reflections also appear while offline.
      saveReflection(user.uid, note.id, r.text, r.source).catch(() =>
        setToast({ message: 'The reflection couldn’t be saved. Please try again.' }),
      )
    })
  }

  function showPatterns() {
    // Patterns are a bigger job, so they prefer the cloud, unless the user chose Private.
    const patternMode: Mode = mode === 'private' ? 'private' : 'cloud'
    void track('patterns', async () => {
      const { findPatterns } = await loadAI()
      const recent = list.slice(0, PATTERN_WINDOW).map((n) => n.text)
      setPatterns({ ...(await findPatterns(recent, patternMode)), count: recent.length })
    })
  }

  function remove(note: Note) {
    if (!user) return
    deleteNote(user.uid, note.id).then(
      () =>
        setToast({
          message: 'Entry deleted',
          action: { label: 'Undo', run: () => void restoreNote(user.uid, note) },
        }),
      () => setToast({ message: 'Couldn’t delete the entry. Please try again.' }),
    )
  }

  const activeMode = MODES.find((m) => m.id === mode)!

  return (
    <div className="app">
      <header className="header">
        <span className="brand">Hybrid Journal</span>
        <div className="segmented" role="radiogroup" aria-label="Where the AI runs">
          {MODES.map((m) => (
            <button
              key={m.id}
              role="radio"
              aria-checked={mode === m.id}
              className={mode === m.id ? 'is-active' : ''}
              onClick={() => setMode(m.id)}
              title={m.hint}
            >
              {m.id === 'private' && <LockIcon width={13} height={13} />}
              {m.label}
            </button>
          ))}
        </div>
      </header>

      <main className="main">
        {fatal && <p className="banner" role="alert">{fatal}</p>}

        <form
          className="composer"
          onSubmit={(e) => {
            e.preventDefault()
            save()
          }}
        >
          <label htmlFor="entry" className="date">{today}</label>
          <textarea
            id="entry"
            ref={editor}
            rows={4}
            maxLength={MAX_NOTE_LENGTH}
            placeholder="What’s on your mind?"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
                e.preventDefault()
                save()
              }
            }}
          />
          <div className="composer-foot">
            <span className="hint">{activeMode.hint}</span>
            <button type="submit" className="btn-primary" disabled={!canSave}>Save</button>
          </div>
        </form>

        {list.length > 0 && (
          <div className="list-head">
            <h2>Entries</h2>
            {list.length >= 2 && (
              <button className="btn-quiet" onClick={showPatterns} disabled={busy.has('patterns')}>
                <SparkIcon />
                {busy.has('patterns') ? 'Reading…' : 'Find patterns'}
              </button>
            )}
          </div>
        )}

        {patterns && (
          <section className="patterns" aria-label="Patterns">
            <div className="patterns-head">
              <span>Patterns in your last {patterns.count} {patterns.count === 1 ? 'entry' : 'entries'}</span>
              <button className="btn-close" onClick={() => setPatterns(null)} aria-label="Close patterns">×</button>
            </div>
            <p className="patterns-text">{patterns.text}</p>
            <Source source={patterns.source} />
          </section>
        )}

        {notes === null && !fatal && <div className="loading" aria-label="Loading" />}

        {notes?.length === 0 && (
          <p className="empty">Your entries will appear here. Write one, then tap <em>Reflect</em> to see the AI at work.</p>
        )}

        <ul className="entries">
          {list.map((n) => {
            const date = n.createdAt?.toDate()
            const working = busy.has(n.id)
            return (
              <li key={n.id} className="entry">
                <time className="date" dateTime={date?.toISOString()}>
                  {date ? `${dayFmt.format(date)} · ${timeFmt.format(date)}` : ''}
                </time>
                <p className="entry-text">{n.text}</p>
                {n.reflection && !working && <Reflection text={n.reflection} source={n.reflectionSource} />}
                {working && <div className="reflection is-loading" aria-label="Reflecting" />}
                <div className="entry-actions">
                  <button className="btn-quiet" onClick={() => reflect(n)} disabled={working}>
                    {working ? 'Reflecting…' : n.reflection ? 'Reflect again' : 'Reflect'}
                  </button>
                  <button className="btn-icon" onClick={() => remove(n)} aria-label="Delete entry" title="Delete">
                    <TrashIcon />
                  </button>
                </div>
              </li>
            )
          })}
        </ul>
      </main>

      {toast && (
        <div className="toast" role="status">
          <span>{toast.message}</span>
          {toast.action && (
            <button
              onClick={() => {
                toast.action!.run()
                setToast(null)
              }}
            >
              {toast.action.label}
            </button>
          )}
        </div>
      )}
    </div>
  )
}
