// STEP 4 — The screen the user sees.
import { useEffect, useState } from 'react'
import type { User } from 'firebase/auth'
import { watchUser } from './firebase'
import { reflectOnEntry, weeklyInsights, type AIResult, type Mode } from './ai'
import { addNote, deleteNote, saveReflection, watchNotes, type Note } from './notes'

const MODE_LABELS: Record<Mode, string> = {
  private: '🔒 Private (device only)',
  hybrid: '⚡ Hybrid (device first)',
  cloud: '☁️ Cloud first',
}

function SourceBadge({ source }: { source?: string }) {
  if (!source) return null
  const onDevice = source === 'on_device'
  return (
    <span className={`badge ${onDevice ? 'device' : 'cloud'}`}>
      {onDevice ? '🔒 Ran on your device' : source === 'in_cloud' ? '☁️ Ran in the cloud' : '❔ Unknown'}
    </span>
  )
}

export default function App() {
  const [user, setUser] = useState<User | null>(null)
  const [notes, setNotes] = useState<Note[]>([])
  const [draft, setDraft] = useState('')
  const [mode, setMode] = useState<Mode>('hybrid')
  const [busyId, setBusyId] = useState<string | null>(null)
  const [insights, setInsights] = useState<AIResult | null>(null)
  const [error, setError] = useState('')
  const [online, setOnline] = useState(navigator.onLine)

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

  async function run<T>(id: string, job: () => Promise<T>) {
    setError('')
    setBusyId(id)
    try {
      return await job()
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e))
    } finally {
      setBusyId(null)
    }
  }

  async function handleSave() {
    if (!user || !draft.trim()) return
    await run('save', () => addNote(user.uid, draft.trim()))
    setDraft('')
  }

  async function handleReflect(note: Note) {
    if (!user) return
    await run(note.id, async () => {
      const r = await reflectOnEntry(note.text, mode)
      await saveReflection(user.uid, note.id, r.text, r.source)
    })
  }

  async function handleInsights() {
    const r = await run('insights', () => weeklyInsights(notes.slice(0, 7).map((n) => n.text), mode === 'private' ? 'private' : 'cloud'))
    if (r) setInsights(r)
  }

  return (
    <main className="app">
      <header>
        <h1>📓 Hybrid Journal</h1>
        <p className="sub">Your private AI journaling companion: it thinks on your device when it can and uses the cloud when it needs to.</p>
        <div className="toolbar">
          <label>
            AI mode:{' '}
            <select value={mode} onChange={(e) => setMode(e.target.value as Mode)}>
              {(Object.keys(MODE_LABELS) as Mode[]).map((m) => (
                <option key={m} value={m}>{MODE_LABELS[m]}</option>
              ))}
            </select>
          </label>
          <span className={`status ${online ? 'on' : 'off'}`}>{online ? '🟢 Online' : '🔴 Offline: on-device AI only'}</span>
        </div>
      </header>

      <section className="card">
        <textarea
          placeholder="How was your day? Write anything. It stays yours."
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          rows={5}
        />
        <button onClick={handleSave} disabled={!user || !draft.trim() || busyId === 'save'}>
          {busyId === 'save' ? 'Saving…' : 'Save entry'}
        </button>
      </section>

      {error && <p className="error">⚠️ {error}</p>}

      <section className="card">
        <div className="row">
          <h2>✨ Weekly insights</h2>
          <button onClick={handleInsights} disabled={notes.length < 2 || busyId === 'insights'}>
            {busyId === 'insights' ? 'Thinking…' : 'Find patterns in my last 7 entries'}
          </button>
        </div>
        {notes.length < 2 && <p className="muted">Write at least 2 entries to unlock insights.</p>}
        {insights && (
          <>
            <SourceBadge source={insights.source} />
            <pre className="ai">{insights.text}</pre>
          </>
        )}
      </section>

      <section>
        <h2>My entries</h2>
        {notes.length === 0 && <p className="muted">No entries yet.</p>}
        {notes.map((n) => (
          <article key={n.id} className="card note">
            <div className="row">
              <small className="muted">{n.createdAt?.toDate().toLocaleString() ?? 'just now'}</small>
              <button className="link" onClick={() => user && deleteNote(user.uid, n.id)}>Delete</button>
            </div>
            <p>{n.text}</p>
            <button onClick={() => handleReflect(n)} disabled={busyId === n.id}>
              {busyId === n.id ? 'Reflecting…' : n.reflection ? 'Reflect again' : '🪞 Reflect with AI'}
            </button>
            {n.reflection && (
              <>
                <SourceBadge source={n.reflectionSource} />
                <pre className="ai">{n.reflection}</pre>
              </>
            )}
          </article>
        ))}
      </section>
    </main>
  )
}
