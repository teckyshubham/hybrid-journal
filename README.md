<div align="center">

# Hybrid Journal

**A private AI journal that thinks on your device first and reaches for the cloud only when it has to.**

Built for [#BuildHybridAI 2026](https://firebasehybridaihackathon.devpost.com/) with **Firebase AI Logic hybrid inference**:
Gemini Nano in Chrome on device, Gemini in the cloud, one API.

[**Live demo**](https://hybrid-journal.web.app) · [**Demo video**](https://youtu.be/icfw1RuN_sI) · [How it works](#how-it-works) · [Run locally](#getting-started) · [Plain-English guide](docs/EXPLAINED.md)

[![CI](https://github.com/teckyshubham/hybrid-journal/actions/workflows/ci.yml/badge.svg)](https://github.com/teckyshubham/hybrid-journal/actions/workflows/ci.yml)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178c6)
![Firebase](https://img.shields.io/badge/Firebase-AI%20Logic-ffca28)
![License: MIT](https://img.shields.io/badge/license-MIT-green)

<img src="docs/images/app.png" alt="Hybrid Journal: a calm, single-column journal with Private, Hybrid and Cloud modes" width="760">

</div>

---

## Why

A journal is the most personal thing people write, yet "AI features" usually mean shipping every word to a server.
Hybrid Journal flips the default: **short, personal work runs locally**, **heavy work goes to the cloud**, and the
user can see where every answer was made and choose a mode that **never leaves the device**.

## Features

| | |
|---|---|
| **Reflect** | Turns one entry into a summary, a mood, tags and a gentle follow-up question |
| **Find patterns** | Reads your recent entries together and surfaces themes and one small suggestion |
| **Private · Hybrid · Cloud** | A single switch that maps directly onto Firebase AI Logic inference modes |
| **Provenance labels** | Every AI answer is labelled *On this device* or *In the cloud*, read from `response.inferenceSource` |
| **Offline-first** | Write, edit, delete and reflect with no network. Firestore syncs when you reconnect |
| **Edit with integrity** | Editing an entry clears its now-stale reflection and stamps a server-verified `editedAt` |
| **Undo** | Deletes are instant and reversible, with no blocking confirm dialogs |

## How it works

```mermaid
flowchart LR
    U([You write an entry]) --> R{Which job?}
    R -- "Reflect<br/>(small, personal)" --> D["PREFER_ON_DEVICE<br/>Gemini Nano in Chrome"]
    R -- "Find patterns<br/>(many entries)" --> C["PREFER_IN_CLOUD<br/>Gemini via Firebase AI Logic"]
    P([Private mode]) -. forces .-> O["ONLY_ON_DEVICE<br/>never sent to an AI server"]
    D --> L[Label: On this device / In the cloud]
    C --> L
    O --> L
```

**Routing by job size.** The mode switch picks the inference policy, and each feature then applies its own preference:

| Mode | Reflect (one entry) | Find patterns (up to 7 entries) |
|---|---|---|
| 🔒 **Private** | `ONLY_ON_DEVICE` | `ONLY_ON_DEVICE` |
| **Hybrid** (default) | `PREFER_ON_DEVICE` | `PREFER_IN_CLOUD` |
| **Cloud** | `PREFER_IN_CLOUD` | `PREFER_IN_CLOUD` |

The whole hybrid layer is one small module, [`src/ai.ts`](src/ai.ts):

```ts
const INFERENCE: Record<Mode, InferenceMode> = {
  private: InferenceMode.ONLY_ON_DEVICE,   // never leaves the device
  hybrid:  InferenceMode.PREFER_ON_DEVICE, // device first, cloud as fallback
  cloud:   InferenceMode.PREFER_IN_CLOUD,  // cloud first, device as fallback (e.g. offline)
}
```

### Architecture

```mermaid
flowchart TB
    subgraph Browser["Chrome"]
        UI[React UI] --> AIM["ai.ts<br/>(lazy-loaded)"]
        AIM --> Nano[Gemini Nano<br/>Prompt API]
        UI --> FS[(Firestore<br/>offline cache)]
    end
    AIM -- "App Check token" --> Logic[Firebase AI Logic] --> Gemini[Gemini, cloud]
    FS <-- "security rules" --> FSC[(Cloud Firestore)]
    UI -- anonymous --> Auth[Firebase Auth]
```

### Firebase products used

| Product | Role |
|---|---|
| **AI Logic** | Hybrid inference: one `GenerativeModel`, three inference modes |
| **App Check** | reCAPTCHA Enterprise, enforced on AI Logic. Debug token in development |
| **Authentication** | Anonymous sign-in: a private journal without a sign-up form |
| **Firestore** | Per-user entries with offline persistence and strict security rules |
| **Hosting** | Serves the production build at [hybrid-journal.web.app](https://hybrid-journal.web.app) |

## Security & privacy

- **Owner-only data.** Entries live at `users/{uid}/notes/{noteId}`. Rules reject any read or write from another user.
- **Schema enforced on the server.** Only known fields are accepted, text must be 1–10,000 characters, and
  `reflectionSource` must be `on_device`, `in_cloud` or `unknown`.
- **Tamper-resistant history.** `createdAt` can never change. An edit must stamp `editedAt` with the
  server's own time (`request.time`), so entries can't be backdated.
- **Private mode is a hard guarantee, not a preference.** `ONLY_ON_DEVICE` fails closed: if Gemini Nano
  isn't available, nothing is sent to the cloud.
- **No secrets in the repo.** Configuration comes from `.env` (gitignored). See [`.env.example`](.env.example).

All of the above is covered by tests: see [`tests/rules`](tests/rules/firestore.rules.test.mjs).

## Getting started

**Prerequisites:** Node 22.18+, a recent desktop Chrome, and a Firebase project. For the emulators and rules tests you also need
Java 21+ and `firebase-tools`.

```bash
git clone https://github.com/teckyshubham/hybrid-journal.git
cd hybrid-journal
cp .env.example .env      # add your Firebase web config + reCAPTCHA Enterprise key
npm install
npm run dev               # http://localhost:5173
```

**Develop offline against the emulators** (no cloud project data is touched):

```bash
npm run emulators                          # Auth + Firestore emulators, UI at http://127.0.0.1:4000
VITE_USE_EMULATORS=true npm run dev        # in a second terminal
```

**Enable on-device AI in Chrome:** turn on `chrome://flags/#prompt-api-for-gemini-nano`, relaunch, and check that
the model is ready at `chrome://on-device-internals`. Without it, Hybrid and Cloud modes fall back to the cloud, and
Private mode explains that on-device AI is unavailable.

<details>
<summary><b>Firebase console setup (one time)</b></summary>

1. Create a Firebase project and register a **Web app**. Copy its config into `.env`.
2. **Firestore:** create a database, then run `firebase deploy --only firestore:rules`.
3. **Authentication:** enable the **Anonymous** provider.
4. **AI Logic:** click *Get started* and choose the Gemini Developer API.
5. **App Check:** register the web app with **reCAPTCHA Enterprise**, put the site key in `.env`, and enforce it on AI Logic.
   For local development, add a debug token and set `VITE_APPCHECK_DEBUG_TOKEN`.

A step-by-step walkthrough lives in [docs/EXPLAINED.md](docs/EXPLAINED.md#-setup-checklist-do-these-once).
</details>

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Start the Vite dev server |
| `npm run build` | Type-check and build for production into `dist/` |
| `npm run typecheck` | TypeScript only |
| `npm run lint` | Lint with oxlint |
| `npm test` | Unit tests (`node:test`, no extra dependencies) |
| `npm run test:rules` | Firestore security-rules tests against the local emulators |
| `npm run emulators` | Start the Auth + Firestore emulators |
| `npm run deploy` | Build, then deploy Hosting and Firestore rules |

CI runs type-checking, linting, unit tests, rules tests and a production build on every push and pull request.

## Project structure

```
src/
├── firebase.ts    App, App Check, Auth, Firestore (+ optional emulators)
├── ai.ts          Hybrid inference: modes, prompts, provenance (lazy-loaded)
├── modes.ts       Mode definitions + reflection parser (pure, unit-tested)
├── notes.ts       Firestore data access: add, edit, reflect, delete, restore
├── App.tsx        The single-screen UI
├── icons.tsx      Inline SVG icon set
└── index.css      Design tokens and styles
tests/
├── modes.test.ts                    Parser and mode tests
└── rules/firestore.rules.test.mjs   Security-rules tests (emulator)
firestore.rules    Server-side access control and schema validation
```

## Engineering notes

- **Fast first paint.** The Firebase AI SDK is code-split and prefetched when the browser is idle, so the
  journal is interactive before the AI code arrives.
- **Writes never block the UI.** Firestore's local cache applies writes immediately. If the server rejects one,
  the user's text is restored, so nothing is lost.
- **Concurrent AI jobs.** Each reflection is tracked separately, so several can run at once without clobbering each other.
- **Model output is untrusted input.** The reflection parser tolerates markdown and missing fields, and falls back to plain text.
- **Accessible by default.** Semantic landmarks, a radio-group mode switch, visible focus rings, keyboard shortcuts
  (⌘/Ctrl + Enter to save, Esc to cancel an edit) and `prefers-reduced-motion` support.

## Roadmap

- On-device embeddings for private semantic search across entries
- Privacy Shield: redact names and health details on device before any cloud call
- Android client with Gemini Nano via Firebase AI Logic

## Docs

- [docs/EXPLAINED.md](docs/EXPLAINED.md): the whole project explained in plain English, with diagrams
- [docs/DEMO_SCRIPT.md](docs/DEMO_SCRIPT.md): the shot-by-shot demo video script
- [docs/DEMO_VIDEO.md](docs/DEMO_VIDEO.md): recording guide and Devpost submission text
- [PROJECT_LOG.md](PROJECT_LOG.md): a running log of how the project was built

## License

[MIT](LICENSE)
