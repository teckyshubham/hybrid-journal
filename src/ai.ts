// STEP 2 — The "AI brain". This is the heart of the hackathon: HYBRID inference.
// Same code, two possible brains:
//   🔒 On-device  = Gemini Nano built into Chrome (private, free, works offline)
//   ☁️  Cloud      = Gemini in Google's cloud (smarter, needs internet)
import { getGenerativeModel, InferenceMode, type InferenceSource } from 'firebase/ai'
import { ai } from './firebase'

const CLOUD_MODEL = import.meta.env.VITE_GEMINI_MODEL || 'gemini-flash-lite-latest'

export type Mode = 'private' | 'hybrid' | 'cloud'

const MODE_MAP: Record<Mode, InferenceMode> = {
  private: InferenceMode.ONLY_ON_DEVICE, // never leaves your computer
  hybrid: InferenceMode.PREFER_ON_DEVICE, // try device first, fall back to cloud
  cloud: InferenceMode.PREFER_IN_CLOUD, // best quality, for heavy tasks
}

function model(mode: Mode) {
  return getGenerativeModel(ai, {
    mode: MODE_MAP[mode],
    inCloudParams: { model: CLOUD_MODEL },
    onDeviceParams: { createOptions: { expectedInputs: [{ type: 'text' }] } },
  })
}

export interface AIResult {
  text: string
  source: InferenceSource | 'unknown'
}

async function ask(prompt: string, mode: Mode): Promise<AIResult> {
  const result = await model(mode).generateContent(prompt)
  return { text: result.response.text().trim(), source: result.response.inferenceSource ?? 'unknown' }
}

/** Quick, private job: summarize ONE journal entry + suggest a mood and tags. */
export function reflectOnEntry(entry: string, mode: Mode) {
  return ask(
    `You are a kind journaling companion. Read this private journal entry and reply in exactly this format:
Summary: <one sentence>
Mood: <one word>
Tags: <3 short comma-separated tags>
Gentle prompt: <one short question to help the writer reflect>

Entry:
"""${entry}"""`,
    mode,
  )
}

/** Heavier job: look across MANY entries and find patterns (good fit for the cloud). */
export function weeklyInsights(entries: string[], mode: Mode) {
  const joined = entries.map((e, i) => `Entry ${i + 1}:\n${e}`).join('\n\n')
  return ask(
    `You are a thoughtful journaling coach. Read these journal entries and write:
1. Three patterns or themes you notice (one line each)
2. One thing the writer is doing well
3. One small, practical suggestion for next week
Keep it warm and under 150 words.

${joined}`,
    mode,
  )
}
