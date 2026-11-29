# 📓 Hybrid Journal: a #BuildHybridAI 2026 entry

A private AI journaling companion for the web (Chrome). It reflects on your journal entries
**on your own device** with Gemini Nano when it can, and falls back to **cloud Gemini** when it has to.
Both paths go through **Firebase AI Logic hybrid inference**.

> New to all this? Start with **[docs/EXPLAINED.md](docs/EXPLAINED.md)**, a plain-English guide with diagrams.
> Recording the demo? See **[docs/DEMO_VIDEO.md](docs/DEMO_VIDEO.md)**.
> Everything we've done so far is recorded in **[PROJECT_LOG.md](PROJECT_LOG.md)**.

## How it uses Firebase AI Logic
| Feature | Inference mode | Why |
|---|---|---|
| Reflect on one entry | `PREFER_ON_DEVICE` (or `ONLY_ON_DEVICE` in Private mode) | Short, personal text should stay on the device |
| Find patterns across entries | `PREFER_IN_CLOUD` | A bigger job, so the stronger cloud model helps |
| 🔒 Private mode | `ONLY_ON_DEVICE` | Guarantees nothing is sent to an AI server |

Every AI answer shows a badge (*On this device* or *In the cloud*), read from `response.inferenceSource`.

**Firebase products used:** AI Logic, App Check (reCAPTCHA Enterprise, debug token in dev), Authentication (anonymous), Firestore.

## Run it
```bash
cp .env.example .env     # fill in your Firebase web config + reCAPTCHA key
npm install
npm run dev              # open the URL in Chrome
```
See [docs/EXPLAINED.md → "Setup checklist"](docs/EXPLAINED.md#-setup-checklist-do-these-once) for the Firebase console steps.

## Code map
- `src/firebase.ts`: connects to Firebase, App Check, Auth, Firestore and AI
- `src/ai.ts`: the hybrid AI calls (the core of the project)
- `src/notes.ts`: saves and loads journal entries
- `src/App.tsx`: the screen
- `firestore.rules`: each user can only see their own entries

License: MIT
