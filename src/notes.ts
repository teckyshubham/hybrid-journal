// STEP 3 — The "notebook shelf". Saves entries in Firestore (a cloud database),
// in a folder that only the signed-in user can read (see firestore.rules).
import {
  addDoc, collection, deleteDoc, doc, onSnapshot, orderBy, query, serverTimestamp, updateDoc,
} from 'firebase/firestore'
import { db } from './firebase'

export interface Note {
  id: string
  text: string
  reflection?: string
  reflectionSource?: string
  createdAt?: { toDate: () => Date }
}

const notesCol = (uid: string) => collection(db, 'users', uid, 'notes')

export function watchNotes(uid: string, cb: (notes: Note[]) => void) {
  return onSnapshot(query(notesCol(uid), orderBy('createdAt', 'desc')), (snap) =>
    cb(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Note, 'id'>) }))),
  )
}

export const addNote = (uid: string, text: string) =>
  addDoc(notesCol(uid), { text, createdAt: serverTimestamp() })

export const saveReflection = (uid: string, id: string, reflection: string, reflectionSource: string) =>
  updateDoc(doc(db, 'users', uid, 'notes', id), { reflection, reflectionSource })

export const deleteNote = (uid: string, id: string) => deleteDoc(doc(db, 'users', uid, 'notes', id))
