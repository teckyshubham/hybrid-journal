// STEP 2: The AI "brain", the heart of the hackathon: HYBRID inference.
// The same call can run on one of two brains:
//   On this device = Gemini Nano built into Chrome (private, free, works offline)
//   In the cloud   = Gemini through Firebase AI Logic (stronger, needs internet)
// This file is loaded only when the AI is first used (App.tsx imports it lazily).
import {
  getAI, getGenerativeModel, GoogleAIBackend, InferenceMode, type GenerativeModel, type InferenceSource,
} from 'firebase/ai'
import { firebaseApp } from './firebase'
import type { Mode } from './modes'

const CLOUD_MODEL = import.meta.env.VITE_GEMINI_MODEL || 'gemini-flash-lite-latest'
const ai = getAI(firebaseApp, { backend: new GoogleAIBackend() })

const INFERENCE: Record<Mode, InferenceMode> = {
  private: InferenceMode.ONLY_ON_DEVICE, // never leaves the device
  hybrid: InferenceMode.PREFER_ON_DEVICE, // device first, cloud as fallback
  cloud: InferenceMode.PREFER_IN_CLOUD, // cloud first, device as fallback (e.g. offline)
}

// Build each model once and reuse it, instead of creating a new one on every click.
const models = new Map<Mode, GenerativeModel>()
function model(mode: Mode) {
  let m = models.get(mode)
  if (!m) {
    m = getGenerativeModel(ai, {
      mode: INFERENCE[mode],
      inCloudParams: { model: CLOUD_MODEL },
      onDeviceParams: { createOptions: { expectedInputs: [{ type: 'text' }] } },
    })
    models.set(mode, m)
  }
  return m
}

export interface AIResult {
  text: string
  source: InferenceSource | 'unknown'
}

async function ask(prompt: string, mode: Mode): Promise<AIResult> {
  try {
    const { response } = await model(mode).generateContent(prompt)
    const text = response.text().trim()
    if (!text) throw new Error('The AI returned an empty answer. Please try again.')
    return { text, source: response.inferenceSource ?? 'unknown' }
  } catch (e) {
    throw new Error(friendlyError(e, mode), { cause: e })
  }
}

/** Turns SDK errors into one clear sentence a person can act on. */
function friendlyError(e: unknown, mode: Mode): string {
  const msg = e instanceof Error ? e.message : String(e)
  if (mode === 'private' && /on-?device|not available|unavailable|LanguageModel/i.test(msg))
    return 'On-device AI isn’t available in this browser yet. Switch to Hybrid to use the cloud.'
  if (!navigator.onLine) return 'You’re offline and on-device AI isn’t available. Try again when you’re back online.'
  if (/quota|429|exhausted/i.test(msg)) return 'The AI is busy right now. Please try again in a minute.'
  if (/app.?check|401|403/i.test(msg)) return 'This app couldn’t be verified. Refresh the page and try again.'
  return 'The AI couldn’t respond. Please try again.'
}

// Keeps a stray `"""` inside an entry from breaking out of the quoted block.
const quote = (s: string) => s.replaceAll('"""', '"')

/** Small, private job: reflect on ONE entry. */
export function reflectOnEntry(entry: string, mode: Mode) {
  return ask(
    `You are a kind journaling companion. Read this private journal entry.
Reply with exactly these four lines, in plain text with no markdown:
Summary: <one sentence>
Mood: <one word>
Tags: <three short comma-separated tags>
Question: <one short question that helps the writer reflect>

Entry:
"""${quote(entry)}"""`,
    mode,
  )
}

/** Bigger job: find patterns across several entries (a good fit for the cloud). */
export function findPatterns(entries: string[], mode: Mode) {
  const joined = entries.map((e, i) => `Entry ${i + 1}:\n"""${quote(e)}"""`).join('\n\n')
  return ask(
    `You are a thoughtful journaling coach. Read these journal entries and reply in plain text with no markdown:
- Two or three themes you notice, one short line each
- One thing the writer is doing well
- One small, practical suggestion
Keep it warm and under 120 words.

${joined}`,
    mode,
  )
}
