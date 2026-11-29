// STEP 1 — Connect to Firebase (think of it as "plugging in" the app).
import { initializeApp } from 'firebase/app'
import { initializeAppCheck, ReCaptchaEnterpriseProvider } from 'firebase/app-check'
import { getAuth, signInAnonymously, onAuthStateChanged, type User } from 'firebase/auth'
import { getFirestore } from 'firebase/firestore'
import { getAI, GoogleAIBackend } from 'firebase/ai'

const env = import.meta.env

export const firebaseApp = initializeApp({
  apiKey: env.VITE_FIREBASE_API_KEY,
  authDomain: env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: env.VITE_FIREBASE_APP_ID,
})

// App Check = a "security guard" that proves requests come from OUR app.
// Firebase AI Logic requires it. While developing locally we use a debug token
// (the hackathon rules allow debug tokens in submissions).
if (env.DEV) {
  ;(self as unknown as { FIREBASE_APPCHECK_DEBUG_TOKEN: string | boolean }).FIREBASE_APPCHECK_DEBUG_TOKEN =
    env.VITE_APPCHECK_DEBUG_TOKEN || true
}
initializeAppCheck(firebaseApp, {
  provider: new ReCaptchaEnterpriseProvider(env.VITE_RECAPTCHA_ENTERPRISE_SITE_KEY ?? ''),
  isTokenAutoRefreshEnabled: true,
})

export const auth = getAuth(firebaseApp)
export const db = getFirestore(firebaseApp)
export const ai = getAI(firebaseApp, { backend: new GoogleAIBackend() })

/** Signs the user in anonymously (no email/password needed) and reports the user. */
export function watchUser(cb: (user: User | null) => void) {
  const unsub = onAuthStateChanged(auth, (u) => {
    if (u) cb(u)
    else signInAnonymously(auth).catch((e) => console.error('Sign-in failed', e))
  })
  return unsub
}
