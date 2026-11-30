import { test } from 'node:test'
import assert from 'node:assert/strict'
import { MODES, parseReflection } from '../src/modes.ts'

test('parses a well-formed reflection', () => {
  const r = parseReflection('Summary: A restless night.\nMood: anxious.\nTags: sleep, work, stress\nQuestion: What helped?')
  assert.deepEqual(r, { summary: 'A restless night.', mood: 'anxious', tags: ['sleep', 'work', 'stress'], question: 'What helped?' })
})

test('strips markdown the model adds anyway', () => {
  const r = parseReflection('**Summary:** Calm day.\n**Mood:** calm\n**Tags:** run, focus\n**Question:** Why?')
  assert.equal(r?.summary, 'Calm day.')
  assert.deepEqual(r?.tags, ['run', 'focus'])
})

test('keeps at most four tags and ignores empty ones', () => {
  const r = parseReflection('Summary: x\nTags: a, , b, c, d, e')
  assert.deepEqual(r?.tags, ['a', 'b', 'c', 'd'])
})

test('accepts "Gentle prompt" as the question label', () => {
  assert.equal(parseReflection('Gentle prompt: Breathe?')?.question, 'Breathe?')
})

test('returns null for free text, so the UI shows it as-is', () => {
  assert.equal(parseReflection('Just a plain answer.'), null)
})

test('every mode has a label and a hint', () => {
  assert.deepEqual(MODES.map((m) => m.id), ['private', 'hybrid', 'cloud'])
  for (const m of MODES) assert.ok(m.label && m.hint)
})
