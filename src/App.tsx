// STEP 4: The screen the user sees.
import { useEffect, useMemo, useRef, useState } from 'react'
import type { User } from 'firebase/auth'
import { watchUser } from './firebase'
import { reflectOnEntry, weeklyInsights, type AIResult, type Mode } from './ai'
import { addNote, deleteNote, saveReflection, watchNotes, type Note } from './notes'
import { CloudIcon, DeviceIcon, LockIcon, ReflectIcon, SparkIcon, TrashIcon } from './icons'

const MODES: { id: Mode; label: string; hint: string }[] = [
  { id: 'private', label: 'Private', hint: 'AI runs only on this device. Nothing is sent to a server.' },
  { id: 'hybrid', label: 'Hybrid', hint: 'Uses this device first and the cloud only when it has to.' },
  { id: 'cloud', label: 'Cloud', hint: 'Uses the cloud model first, for the best quality.' },
]

const dayFmt = new Intl.DateTimeFormat(undefined, { weekday: 'long', day: 'numeric', month: 'long' })
const timeFmt = new Intl.DateTimeFormat(undefined, { hour: 'numeric', minute: '2-digit' })

/** Turns the AI's "Summary: … / Mood: … / Tags: …" text into fields. */
function parseReflection(text: string) {
  const get = (key: string) => text.match(new RegExp(`${key}\\s*:\\s*(.+)`, 'i'))?.[1]?.trim()
  const summary = get('Summary')
  const mood = get('Mood')
  const tags = get('Tags')?.split(',').map((t) => t.trim().replace(/^#/, '')).filter(Boolean)
  const prompt = get('Gentle prompt')
  return summary || mood || prompt ? { summary, mood, tags, prompt } : null
}

function Source({ source }: { source?: string }) {
  if (!source) return null
  const onDevice = source === 'on_device'
  return (
    <span className={`source ${onDevice ? 'is-device' : 'is-cloud'}`}>
      {onDevice ? <DeviceIcon /> : <CloudIcon />}
      {onDevice ? 'Processed on this device' : 'Processed in the cloud'}
    </span>
  )
}

function Reflection({ text, source }: { text: string; source?: string }) {
  const r = parseReflection(text)
  return (
    <div className="reflection">
      <div className="reflection-head">
        <span className="eyebrow">Reflection</span>
        <Source source={source} />
      </div>
      {r ? (
        <>
          {r.summary && <p className="reflection-summary">{r.summary}</p>}
          {(r.mood || r.tags?.length) && (
            <div className="chips">
              {r.mood && <span className="chip chip-mood">{r.mood}</span>}
              {r.tags?.map((t) => <span key={t} className="chip">{t}</span>)}
            </div>
          )}
          {r.prompt && <blockquote className="reflection-prompt">{r.prompt}</blockquote>}
        </>
      ) : (
        <p className="reflection-summary">{text}</p>
      )}
    </div>
  )
}

export default function App() {
  const [user, setUser] = useState<User | null>(null)
  const [notes, setNotes] = useState<Note[] | null>(null)
  const [draft, setDraft] = useState('')
  const [mode, setMode] = useState<Mode>('hybrid')
  const [busy, setBusy] = useState<string | null>(null)
  const [insights, setInsights] = useState<AIResult | null>(null)
  const [error, setError] = useState('')
  const [online, setOnline] = useState(navigator.onLine)
  const editor = useRef<HTMLTextAreaElement>(null)
  const [today] = useState(() => dayFmt.format(new Date()))

  useEffect(() => watchUser(setUser), [])
  useEffect(() => (user ? watchNotes(user.uid, setNotes) : undefined), [user])
  useEffect(() => {
    const update = () => setOnline(navigator.onLine)
    window.addEventListener('online', update)
    window.addEventListener('offline', update)
    return () => {
      window.removeEventListener('online', update)
      window.removeEventListener('offline', update)
    }
  }, [])

  // Let the writing area grow with the text.
  useEffect(() => {
    const el = editor.current
    if (!el) return
    el.style.height = 'auto'
    el.style.height = `${Math.max(el.scrollHeight, 168)}px`
  }, [draft])

  const words = useMemo(() => (draft.trim() ? draft.trim().split(/\s+/).length : 0), [draft])
  const list = notes ?? []
  const activeMode = MODES.find((m) => m.id === mode)!

  async function run<T>(id: string, job: () => Promise<T>) {
    setError('')
    setBusy(id)
    try {
      return await job()
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e))
    } finally {
      setBusy(null)
    }
  }

  async function handleSave() {
    if (!user || !draft.trim()) return
    const text = draft.trim()
    setDraft('')
    const ok = await run('save', () => addNote(user.uid, text).then(() => true))
    if (!ok) setDraft(text)
  }

  async function handleReflect(note: Note) {
    if (!user) return
    await run(note.id, async () => {
      const r = await reflectOnEntry(note.text, mode)
      await saveReflection(user.uid, note.id, r.text, r.source)
    })
  }

  async function handleInsights() {
    const r = await run('insights', () =>
      weeklyInsights(list.slice(0, 7).map((n) => n.text), mode === 'private' ? 'private' : 'cloud'),
    )
    if (r) setInsights(r)
  }

  function handleDelete(note: Note) {
    if (user && window.confirm('Delete this entry? This can’t be undone.')) deleteNote(user.uid, note.id)
  }

  return (
    <div className="shell">
      <header className="topbar">
        <div className="brand">
          <span className="brand-mark" aria-hidden>H</span>
          <span className="brand-name">Hybrid Journal</span>
        </div>
        <div className="topbar-right">
          <span className={`net ${online ? 'is-on' : 'is-off'}`}>
            <span className="net-dot" />
            {online ? 'Online' : 'Offline · on-device only'}
          </span>
        </div>
      </header>

      <main className="layout">
        <section className="column-main">
          <div className="composer">
            <p className="eyebrow">{today}</p>
            <textarea
              ref={editor}
              className="composer-input"
              placeholder="What’s on your mind today?"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) handleSave()
              }}
              aria-label="New journal entry"
            />
            <div className="composer-foot">
              <span className="meta">
                {words ? `${words} ${words === 1 ? 'word' : 'words'}` : 'Your words are saved only to your account'}
              </span>
              <div className="composer-actions">
                <kbd className="kbd">⌘ Enter</kbd>
                <button className="btn btn-primary" onClick={handleSave} disabled={!user || !draft.trim() || busy === 'save'}>
                  {busy === 'save' ? 'Saving…' : 'Save entry'}
                </button>
              </div>
            </div>
          </div>

          {error && (
            <div className="notice" role="alert">
              <strong>Something went wrong.</strong> {error}
              <button className="btn-text" onClick={() => setError('')}>Dismiss</button>
            </div>
          )}

          <div className="section-head">
            <h2>Entries</h2>
            {list.length > 0 && <span className="meta">{list.length}</span>}
          </div>

          {notes === null && (
            <div className="skeleton-list" aria-label="Loading entries">
              <div className="skeleton" />
              <div className="skeleton" />
            </div>
          )}

          {notes !== null && list.length === 0 && (
            <div className="empty">
              <p className="empty-title">A blank page.</p>
              <p className="meta">Write your first entry above. When you’re ready, ask for a reflection.</p>
            </div>
          )}

          <ol className="entries">
            {list.map((n) => {
              const date = n.createdAt?.toDate()
              return (
                <li key={n.id} className="entry">
                  <div className="entry-date">
                    <span>{date ? dayFmt.format(date) : 'Just now'}</span>
                    {date && <span className="meta">{timeFmt.format(date)}</span>}
                  </div>
                  <div className="entry-body">
                    <p className="entry-text">{n.text}</p>
                    {n.reflection && <Reflection text={n.reflection} source={n.reflectionSource} />}
                    <div className="entry-actions">
                      <button className="btn btn-ghost" onClick={() => handleReflect(n)} disabled={busy === n.id}>
                        <ReflectIcon />
                        {busy === n.id ? 'Reflecting…' : n.reflection ? 'Reflect again' : 'Reflect'}
                      </button>
                      <button className="btn-icon" onClick={() => handleDelete(n)} aria-label="Delete entry" title="Delete entry">
                        <TrashIcon />
                      </button>
                    </div>
                  </div>
                </li>
              )
            })}
          </ol>
        </section>

        <aside className="column-side">
          <div className="panel">
            <p className="eyebrow">Where the AI runs</p>
            <div className="segmented" role="radiogroup" aria-label="AI mode">
              {MODES.map((m) => (
                <button
                  key={m.id}
                  role="radio"
                  aria-checked={mode === m.id}
                  className={`segment ${mode === m.id ? 'is-active' : ''}`}
                  onClick={() => setMode(m.id)}
                >
                  {m.id === 'private' && <LockIcon width={14} height={14} />}
                  {m.label}
                </button>
              ))}
            </div>
            <p className="panel-hint">{activeMode.hint}</p>
          </div>

          <div className="panel">
            <div className="panel-title">
              <SparkIcon />
              <h3>This week</h3>
            </div>
            {list.length < 2 ? (
              <p className="panel-hint">Write two or more entries and we’ll look for patterns across your week.</p>
            ) : (
              <>
                <p className="panel-hint">Looks across your last {Math.min(list.length, 7)} entries for themes and gentle suggestions.</p>
                <button className="btn btn-secondary btn-block" onClick={handleInsights} disabled={busy === 'insights'}>
                  {busy === 'insights' ? 'Reading your week…' : insights ? 'Refresh insights' : 'Find patterns'}
                </button>
              </>
            )}
            {insights && (
              <div className="insights">
                <Source source={insights.source} />
                <p className="insights-text">{insights.text}</p>
              </div>
            )}
          </div>

          <div className="panel panel-quiet">
            <p className="eyebrow">How it works</p>
            <ul className="how">
              <li>
                <DeviceIcon />
                <span><strong>On this device:</strong> Gemini Nano, built into Chrome. Private, and works offline.</span>
              </li>
              <li>
                <CloudIcon />
                <span><strong>In the cloud:</strong> Gemini through Firebase AI Logic, used for bigger tasks.</span>
              </li>
            </ul>
          </div>
        </aside>
      </main>
    </div>
  )
}
