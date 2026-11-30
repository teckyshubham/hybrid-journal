// STEP 1: Connect to Firebase ("plug in" the app).
// The AI library is NOT loaded here. It is loaded later, on first use (see ai.ts),
// so the page opens faster.
import { initializeApp } from 'firebase/app'
import { initializeAppCheck, ReCaptchaEnterpriseProvider } from 'firebase/app-check'
import { connectAuthEmulator, getAuth, onAuthStateChanged, signInAnonymously, type User } from 'firebase/auth'
import { connectFirestoreEmulator, getFirestore } from 'firebase/firestore'

const env = import.meta.env

export const firebaseApp = initializeApp({
  apiKey: env.VITE_FIREBASE_API_KEY,
  authDomain: env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: env.VITE_FIREBASE_APP_ID,
})

// App Check is the "security guard": it proves requests come from this app.
// Firebase AI Logic requires it. During local development we use a debug token.
if (env.DEV) {
  ;(self as unknown as { FIREBASE_APPCHECK_DEBUG_TOKEN?: string | boolean }).FIREBASE_APPCHECK_DEBUG_TOKEN =
    env.VITE_APPCHECK_DEBUG_TOKEN || true
}
initializeAppCheck(firebaseApp, {
  provider: new ReCaptchaEnterpriseProvider(env.VITE_RECAPTCHA_ENTERPRISE_SITE_KEY ?? ''),
  isTokenAutoRefreshEnabled: true,
})

export const auth = getAuth(firebaseApp)
export const db = getFirestore(firebaseApp)

// Local development against the Firebase Emulator Suite (`npm run emulators`).
if (env.DEV && env.VITE_USE_EMULATORS === 'true') {
  connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true })
  connectFirestoreEmulator(db, '127.0.0.1', 8080)
}

// Only one anonymous sign-in may run at a time. Without this guard, React's
// development double-mount could create two anonymous accounts.
let signingIn: Promise<unknown> | null = null

/** Keeps the visitor signed in anonymously and reports the user (or an error). */
export function watchUser(onUser: (user: User) => void, onError: (e: unknown) => void) {
  return onAuthStateChanged(
    auth,
    (user) => {
      if (user) return onUser(user)
      signingIn ??= signInAnonymously(auth).catch((e) => {
        signingIn = null
        onError(e)
      })
    },
    onError,
  )
}
