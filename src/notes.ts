// STEP 3: The "notebook shelf". Saves entries in Firestore, in a folder only the
// signed-in user can read or write (enforced by firestore.rules).
import {
  addDoc, collection, deleteDoc, deleteField, doc, onSnapshot, orderBy, query, serverTimestamp, setDoc, updateDoc,
  type Timestamp,
} from 'firebase/firestore'
import { db } from './firebase'

export interface Note {
  id: string
  text: string
  createdAt: Timestamp | null
  editedAt?: Timestamp
  reflection?: string
  reflectionSource?: string
}

export const MAX_NOTE_LENGTH = 10_000

const notesCol = (uid: string) => collection(db, 'users', uid, 'notes')
const noteDoc = (uid: string, id: string) => doc(db, 'users', uid, 'notes', id)

/** Live list of the user's entries, newest first. */
export function watchNotes(uid: string, onNotes: (notes: Note[]) => void, onError: (e: unknown) => void) {
  return onSnapshot(
    query(notesCol(uid), orderBy('createdAt', 'desc')),
    (snap) =>
      onNotes(
        snap.docs.map((d) => {
          // 'estimate' gives a just-saved entry its local time until the server confirms it.
          const data = d.data({ serverTimestamps: 'estimate' })
          return {
            id: d.id,
            text: data.text,
            createdAt: data.createdAt ?? null,
            editedAt: data.editedAt ?? undefined,
            reflection: data.reflection,
            reflectionSource: data.reflectionSource,
          }
        }),
      ),
    onError,
  )
}

export const addNote = (uid: string, text: string) =>
  addDoc(notesCol(uid), { text: text.slice(0, MAX_NOTE_LENGTH), createdAt: serverTimestamp() })

export const saveReflection = (uid: string, id: string, reflection: string, reflectionSource: string) =>
  updateDoc(noteDoc(uid, id), { reflection, reflectionSource })

/** Rewrites an entry. The old reflection described the old words, so it is cleared. */
export const editNote = (uid: string, id: string, text: string) =>
  updateDoc(noteDoc(uid, id), {
    text: text.slice(0, MAX_NOTE_LENGTH),
    editedAt: serverTimestamp(),
    reflection: deleteField(),
    reflectionSource: deleteField(),
  })

export const deleteNote = (uid: string, id: string) => deleteDoc(noteDoc(uid, id))

/** Puts a deleted entry back exactly as it was (used by "Undo"). */
export function restoreNote(uid: string, { id, ...note }: Note) {
  const data: Record<string, unknown> = { text: note.text, createdAt: note.createdAt ?? serverTimestamp() }
  if (note.editedAt) data.editedAt = note.editedAt
  if (note.reflection) data.reflection = note.reflection
  if (note.reflectionSource) data.reflectionSource = note.reflectionSource
  return setDoc(noteDoc(uid, id), data)
}
