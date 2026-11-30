// Security-rules tests. Runs against the local emulators: `npm run test:rules`.
import { after, before, test } from 'node:test'
import assert from 'node:assert/strict'
import { deleteApp, initializeApp } from 'firebase/app'
import { connectAuthEmulator, getAuth, signInAnonymously } from 'firebase/auth'
import {
  addDoc, collection, connectFirestoreEmulator, deleteDoc, deleteField, doc, getDoc, getFirestore,
  serverTimestamp, setDoc, setLogLevel, terminate, Timestamp, updateDoc,
} from 'firebase/firestore'

const app = initializeApp({ apiKey: 'demo-key', projectId: process.env.GCLOUD_PROJECT ?? 'hybrid-journal' })
const auth = getAuth(app)
const db = getFirestore(app)
connectAuthEmulator(auth, `http://${process.env.FIREBASE_AUTH_EMULATOR_HOST ?? '127.0.0.1:9099'}`, { disableWarnings: true })
connectFirestoreEmulator(db, '127.0.0.1', 8080)
setLogLevel('silent')

const longAgo = Timestamp.fromDate(new Date(2000, 0, 1))
const denied = (p) => assert.rejects(p, /permission/i)
let uid, ref

before(async () => {
  uid = (await signInAnonymously(auth)).user.uid
  ref = await addDoc(collection(db, 'users', uid, 'notes'), { text: 'original', createdAt: serverTimestamp() })
  await updateDoc(ref, { reflection: 'Summary: x', reflectionSource: 'in_cloud' })
})
after(async () => {
  await terminate(db)
  await deleteApp(app)
})

test('owner can edit the text; the old reflection is cleared', async () => {
  await updateDoc(ref, { text: 'edited', editedAt: serverTimestamp(), reflection: deleteField(), reflectionSource: deleteField() })
  const data = (await getDoc(ref)).data()
  assert.equal(data.text, 'edited')
  assert.equal(data.reflection, undefined)
  assert.ok(data.editedAt instanceof Timestamp)
})

test('owner can still add a reflection', () =>
  updateDoc(ref, { reflection: 'Summary: y', reflectionSource: 'on_device' }))

test('an edit must be stamped with the server time', async () => {
  await denied(updateDoc(ref, { text: 'no stamp' }))
  await denied(updateDoc(ref, { text: 'backdated', editedAt: longAgo }))
})

test('createdAt can never change', () => denied(updateDoc(ref, { createdAt: longAgo })))
test('text cannot be empty', () => denied(updateDoc(ref, { text: '', editedAt: serverTimestamp() })))
test('text is capped at 10,000 characters', () =>
  denied(updateDoc(ref, { text: 'a'.repeat(10_001), editedAt: serverTimestamp() })))
test('unknown fields are rejected', () => denied(updateDoc(ref, { hack: true })))
test('reflection source must be a known value', () =>
  denied(updateDoc(ref, { reflection: 'x', reflectionSource: 'elsewhere' })))

test("nobody can touch another user's journal", async () => {
  const other = doc(db, 'users', 'someone-else', 'notes', 'n1')
  await denied(getDoc(other))
  await denied(setDoc(other, { text: 'x', createdAt: serverTimestamp() }))
})

test('undo can restore a deleted, edited entry exactly', async () => {
  const saved = (await getDoc(ref)).data()
  await deleteDoc(ref)
  await setDoc(ref, saved)
  assert.equal((await getDoc(ref)).data().text, 'edited')
})
