// The three AI modes the user can choose from. Kept separate from ai.ts so the
// screen can show them without loading the (large) AI library.
export type Mode = 'private' | 'hybrid' | 'cloud'

export const MODES: { id: Mode; label: string; hint: string }[] = [
  { id: 'private', label: 'Private', hint: 'AI runs only on this device' },
  { id: 'hybrid', label: 'Hybrid', hint: 'This device first, cloud if needed' },
  { id: 'cloud', label: 'Cloud', hint: 'Cloud first, for the best quality' },
]

/** Reads the AI's "Summary: … / Mood: … / Tags: … / Question: …" reply into fields. */
export function parseReflection(raw: string) {
  const text = raw.replace(/[*_#`]/g, '') // strip markdown the model may add anyway
  const get = (...keys: string[]) => {
    for (const k of keys) {
      const v = text.match(new RegExp(`^\\s*${k}\\s*:\\s*(.+)$`, 'im'))?.[1]?.trim()
      if (v) return v
    }
  }
  const summary = get('Summary')
  const mood = get('Mood')?.replace(/[.]$/, '')
  const tags = get('Tags')?.split(',').map((t) => t.trim()).filter(Boolean).slice(0, 4) ?? []
  const question = get('Question', 'Gentle prompt')
  return summary || question ? { summary, mood, tags, question } : null
}
