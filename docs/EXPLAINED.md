# 🧒 The Hackaton project, explained like you're new to all of this

> 💡 **To see the diagrams:** open this file on GitHub, or in VS Code press `Cmd+Shift+V`
> (install the "Markdown Preview Mermaid Support" extension if the diagrams show up as code).

---

## 1. What is this hackathon?

The **#BuildHybridAI 2026** hackathon on Devpost, run by Firebase, asks you to:

> Build an app that uses AI **on your own device** *and* **in the cloud**, using a Google tool called **Firebase AI Logic**.

That's what "hybrid" means: **two brains, one app.**

```mermaid
flowchart LR
    A[📱 Your app] --> B{Which brain?}
    B -->|Small, private job| C[🔒 Device brain<br/>Gemini Nano, inside Chrome<br/>free · private · works offline]
    B -->|Big job or device can't do it| D[☁️ Cloud brain<br/>Gemini, on Google's servers<br/>smarter · needs internet]
```

**An analogy:** the device brain is like doing a sum in your head: quick and private, but it
can't handle everything. The cloud brain is like calling a very smart friend: they know more,
but you have to phone them and they hear what you say.

---

## 2. What are we building?

**📓 Hybrid Journal**, a diary that has an AI friend.

1. You write how your day went.
2. You press **Reflect**. The AI gives you a 1-line summary, your mood, some tags, and one
   kind question to think about. This normally runs **on your device**, because a diary is private.
3. You press **Find patterns**. The AI reads your last 7 entries and spots patterns.
   This is a bigger job, so it goes to the **cloud**.
4. Every answer shows a badge telling you **where the AI ran**: 🔒 *on your device* or ☁️ *in the cloud*.
5. There's a **🔒 Private mode** switch that keeps all AI work on your device.

**Why judges should like it:** it shows *why* hybrid matters. Private things stay private, and heavy
things get the stronger model.

---

## 3. The pieces (what each Firebase product does)

| Piece | Plain English | Where in code |
|---|---|---|
| **Firebase** | Google's toolbox for building apps. We "plug in" to it. | `src/firebase.ts` |
| **Firebase AI Logic** | The switchboard that picks the device brain or the cloud brain | `src/ai.ts` |
| **App Check** | A security guard that makes sure only *our* app can use our AI, not strangers | `src/firebase.ts` |
| **Authentication** | Gives each visitor an invisible ID card (no password needed) | `src/firebase.ts` |
| **Firestore** | A cloud notebook shelf where entries are saved | `src/notes.ts` |
| **Firestore rules** | A lock so you can only open *your own* notebook | `firestore.rules` |
| **React + Vite** | The tools that draw the screen in the browser | `src/App.tsx` |

```mermaid
flowchart TB
    U[🧑 You, in Chrome] --> APP[📓 Hybrid Journal screen<br/>App.tsx]
    APP --> AUTH[🪪 Authentication<br/>invisible ID card]
    APP --> FS[(🗄️ Firestore<br/>your saved entries)]
    APP --> AIL[🧠 Firebase AI Logic<br/>ai.ts]
    AIL --> GUARD[🛡️ App Check<br/>security guard]
    AIL --> NANO[🔒 Gemini Nano<br/>on your computer]
    GUARD --> CLOUD[☁️ Gemini in the cloud]
```

---

## 4. What happens when you press "Reflect with AI"

```mermaid
sequenceDiagram
    actor You
    participant App as 📓 App
    participant Logic as 🧠 AI Logic
    participant Nano as 🔒 Device brain
    participant Cloud as ☁️ Cloud brain
    participant DB as 🗄️ Firestore

    You->>App: Click "Reflect with AI"
    App->>Logic: "Summarize this entry" (mode = device first)
    Logic->>Nano: Can you do it?
    alt Device brain is available
        Nano-->>Logic: Here's the answer ✅
    else Not available (old browser, model not downloaded)
        Logic->>Cloud: Please do it instead
        Cloud-->>Logic: Here's the answer ✅
    end
    Logic-->>App: Answer + "where it ran"
    App->>DB: Save the reflection with the entry
    App-->>You: Show answer + 🔒 or ☁️ badge
```

### The 3 modes (the dropdown at the top)

| Mode in the app | Code name | What it means |
|---|---|---|
| 🔒 Private | `ONLY_ON_DEVICE` | Device only. If the device can't do it, you see an error. Nothing goes to an AI server. |
| ⚡ Hybrid | `PREFER_ON_DEVICE` | Try the device first, then use the cloud if needed. **(default)** |
| ☁️ Cloud first | `PREFER_IN_CLOUD` | Use the cloud first, then fall back to the device if you're offline. |

---

## 5. The folder, explained

```
Hackaton/
├── src/
│   ├── firebase.ts   ← 1. plugs into Firebase (+ security guard, ID card, database, AI)
│   ├── ai.ts         ← 2. ⭐ the hybrid AI brain (the most important file for judges)
│   ├── notes.ts      ← 3. save / load / delete journal entries
│   ├── App.tsx       ← 4. the screen you see
│   ├── index.css     ←    colours and layout
│   └── main.tsx      ←    starts the app
├── docs/EXPLAINED.md ← this guide
├── PROJECT_LOG.md    ← diary of everything we did + our chat
├── firestore.rules   ← "only you can open your notebook"
├── .env.example      ← template for your secret Firebase settings
├── .env              ← (you create this) your real settings, never shared
├── README.md         ← the summary judges read
└── LICENSE           ← MIT open-source licence (the hackathon requires one)
```

---

## 6. ✅ Setup checklist (do these once)

```mermaid
flowchart LR
    S1[1️⃣ Create<br/>Firebase project] --> S2[2️⃣ Add web app<br/>copy keys to .env]
    S2 --> S3[3️⃣ Turn on<br/>AI Logic]
    S3 --> S4[4️⃣ Turn on<br/>Anonymous login]
    S4 --> S5[5️⃣ Create<br/>Firestore]
    S5 --> S6[6️⃣ Set up<br/>App Check]
    S6 --> S7[7️⃣ npm run dev<br/>🎉]
```

1. **Create a Firebase project.** Go to <https://console.firebase.google.com> → *Add project* → give it a name.
2. **Add a web app.** In the project, click the `</>` (Web) icon → register the app → you'll see a block of
   settings (`apiKey`, `projectId`…). In the `Hackaton` folder, copy `.env.example` to `.env`
   and paste each value into the matching line.
3. **Turn on AI Logic.** Left menu → *AI Logic* (under Build/AI) → *Get started* → choose the
   **Gemini Developer API** (it has a free tier).
4. **Turn on Anonymous login.** *Authentication* → *Get started* → *Sign-in method* → enable **Anonymous**.
5. **Create Firestore.** *Firestore Database* → *Create database* → pick a location → then open the
   *Rules* tab, paste in the contents of `firestore.rules`, and click *Publish*.
6. **Set up App Check (the security guard).**
   - *App Check* → *Apps* → your web app → **reCAPTCHA Enterprise** → follow the steps to create a site key.
     Paste the key into `.env` as `VITE_RECAPTCHA_ENTERPRISE_SITE_KEY`.
   - Run the app (step 7) and open Chrome's DevTools console (`Cmd+Option+J`). You'll see a
     **debug token** printed. Copy it → back in *App Check* → your app → ⋮ menu → *Manage debug tokens* → add it.
7. **Run it.**
   ```bash
   cd "/Users/apple/Desktop/Personal Project/Hackaton"
   npm install
   npm run dev
   ```
   Open the link it prints (usually <http://localhost:5173>) **in Chrome**.

### Getting the 🔒 device brain working in Chrome
The device brain (Gemini Nano) comes built into recent desktop Chrome, but the first time you use it,
Chrome has to **download the model** (a few GB). To check:
- Open `chrome://on-device-internals` to see whether the model is ready.
- If it isn't available, try enabling `chrome://flags/#prompt-api-for-gemini-nano` and
  `chrome://flags/#optimization-guide-on-device-model`, then restart Chrome.
- Until it's ready, **Hybrid mode still works**: it quietly uses the cloud brain, and the badge says ☁️.

---

## 7. 🏁 What you must submit (from the hackathon rules)

| To submit | Status |
|---|---|
| Working app that uses Firebase AI Logic hybrid inference | ✅ done and live at https://hybrid-journal.web.app |
| App Check turned on (debug token is OK) | ✅ done, enforced on AI Logic |
| **Public** code repository with an open-source licence | ✅ https://github.com/teckyshubham/hybrid-journal (MIT) |
| Demo video, **max 3 minutes** | ⬜ record it (see `docs/DEMO_VIDEO.md`) |
| Text description: how you used AI Logic, the features, why it's valuable | ✅ ready to paste in `docs/DEMO_VIDEO.md` section 5 |
| Deadline: **Nov 30, 2026** (sources say about 5 PM ET) | ⚠️ check the exact time on Devpost |

### 🎬 A simple 3-minute video script
1. **(0:00–0:20) The problem:** "Journals are private, so people don't want their diary sent to a server."
2. **(0:20–1:20) Demo:** write an entry → *Reflect with AI* → point at the **On this device** badge.
   Turn off Wi-Fi → it still works.
3. **(1:20–2:10) Hybrid:** turn Wi-Fi on → *Find patterns* → **In the cloud** badge. Explain:
   "Small private jobs run on the device, big jobs go to the cloud, and it's the same code with Firebase AI Logic."
4. **(2:10–2:40) Private mode:** switch to 🔒 Private and explain that nothing ever leaves the device.
5. **(2:40–3:00) Tech:** "Firebase AI Logic hybrid inference, App Check, Auth and Firestore."

### Putting it online (optional, but judges like a link)
```bash
npm install -g firebase-tools
firebase login
firebase init hosting      # public directory: dist   · single-page app: Yes
npm run build
firebase deploy
```
