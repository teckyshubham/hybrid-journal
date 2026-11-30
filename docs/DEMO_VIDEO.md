# 🎬 Recording the demo video (max 3 minutes)

The plan in one picture:

```mermaid
flowchart LR
    A[1. Prepare<br/>10 min] --> B[2. Practise once<br/>5 min] --> C[3. Record<br/>3 min] --> D[4. Upload to YouTube<br/>5 min] --> E[5. Paste link<br/>into Devpost]
```

---

## 1. Prepare (about 10 minutes)

### a) Check that the on-device AI works on your Chrome
This is **the most important moment in the video**: it shows the AI running on your laptop.

1. Open **https://hybrid-journal.web.app** in your normal Chrome.
2. Click **Private** at the top.
3. Write `test`, click **Save**, then click **Reflect**.
4. Under the reflection you should see **"On this device"** with a little laptop icon. ✅
   - If you get an error instead, open `chrome://flags/#prompt-api-for-gemini-nano`, set it to **Enabled**,
     click **Relaunch**, and try again. You can also check `chrome://on-device-internals` to see whether the model is ready.
5. Delete the test entry (the bin icon).

### b) Add two "earlier" entries
That way **Find patterns** has something to work with. Paste these in, saving each one:

> Long day at work. The launch slipped again and I felt frustrated, but lunch with a friend helped. I want to sleep earlier this week.

> Went for a run in the morning. Felt calm and focused all day. Finished the design review early.

### c) Make the screen look clean
- Chrome: press **⌘ +** twice (zoom to 125%) so text is readable in the video.
- Hide the bookmarks bar: **⌘ Shift B**.
- Close other tabs. Turn on **Do Not Disturb** (Control Centre → Focus).
- Open the `Hackaton` folder in VS Code with `src/ai.ts` open, for the code scene.

### d) Copy the entry you'll "write" live (so you don't have to type on camera)
> Couldn't sleep last night. Kept thinking about the presentation tomorrow. Made tea at 2am and wrote down everything on my mind, which helped a little.

---

## 2. How to record on a Mac

1. Press **⌘ Shift 5**. A small toolbar appears at the bottom.
2. Choose **Record Selected Portion** and drag a box around the Chrome window, or **Record Entire Screen**.
3. Click **Options** → under *Microphone* pick **MacBook Microphone** (so your voice is recorded).
4. Click **Record**.
5. To stop: click the **■ stop button** in the top menu bar. The video is saved to your **Desktop**.

**Tip:** you don't need one perfect take. Record each scene separately, then join them in iMovie, or just re-record.
Talk slowly and smile. It's fine to sound normal.

---

## 3. The script (about 2 min 50 s)

| Time | What you DO on screen | What you SAY |
|---|---|---|
| **0:00–0:20**<br/>The problem | Show the app with the two entries. | "A journal is the most private thing we write. But most AI apps send every word to a server. **Hybrid Journal** is a journaling companion that runs its AI **on your own device** when it can, and uses the cloud only when it needs to." |
| **0:20–1:00**<br/>Private, on-device | Click **Private**. Paste the new entry, click **Save**, then **Reflect**. Hover over **"On this device"**. | "I'll switch to Private mode and write tonight's entry. When I click Reflect, Gemini Nano, the model built into Chrome, reads it **right here on my laptop**. It gives me a summary, my mood, some tags and a question to think about. And this label confirms it ran **on this device**. Nothing was sent anywhere." |
| **1:00–1:30**<br/>Offline | Turn **Wi-Fi off** in the menu bar (show this). Click **Reflect again** on the same entry. Then turn **Wi-Fi back on**. | "It even works with no internet. Wi-Fi is off, and I still get a reflection, on device. That's the power of hybrid AI." |
| **1:30–2:05**<br/>Cloud for big jobs | Click **Hybrid**. Click **Find patterns**. Point at **"In the cloud"**. | "Some jobs are bigger, like finding patterns across a whole week of entries. For those, the app uses Gemini in the cloud. In Hybrid mode the device is tried first, with the cloud as backup. It's the same code: Firebase AI Logic decides where to run it." |
| **2:05–2:40**<br/>How it's built | Switch to **VS Code**, showing `src/ai.ts`, and scroll to the `INFERENCE` block. | "Here's the core. One Firebase AI Logic model and three modes: only on device, prefer on device, or prefer cloud. The response tells us where it actually ran, and that drives the label you saw. It's secured with **App Check**, uses **anonymous Auth**, and stores entries in **Firestore**, with rules so only you can read your journal." |
| **2:40–2:55**<br/>Close | Back to the app. | "Hybrid Journal: private where it matters, powerful when you need it. Thanks for watching!" |

---

## 4. Upload to YouTube
1. Go to **youtube.com** → click **Create** (camera icon, top right) → **Upload video** → pick the file from your Desktop.
2. Title: **Hybrid Journal: private AI journaling with Firebase AI Logic (#BuildHybridAI)**
3. When asked *"Is it made for kids?"* → **No**.
4. Visibility: **Public** or **Unlisted**. Both work for Devpost. Don't choose Private.
5. Copy the link.

---

## 5. Devpost submission text (copy-paste)

**Tagline:** A private AI journal that thinks on your device first and uses the cloud only when it needs to.

**Inspiration**
Journals are deeply personal, yet AI features usually mean sending every word to a server. We wanted an AI companion
that respects that by default.

**What it does**
- **Reflect** on an entry: a one-line summary, the mood, tags and a thoughtful question.
- **Find patterns** across recent entries: themes, what's going well, and one small suggestion.
- **Private / Hybrid / Cloud** switch, and every AI answer is labelled *On this device* or *In the cloud*.
- Works offline with on-device AI. Entries sync when you reconnect.

**How we built it**
- **Firebase AI Logic hybrid inference** (`firebase/ai`) with `ONLY_ON_DEVICE`, `PREFER_ON_DEVICE` and
  `PREFER_IN_CLOUD` modes. Gemini Nano in Chrome on device, Gemini in the cloud. `response.inferenceSource` drives the labels.
- Short, personal tasks (reflections) prefer the device. Bigger multi-entry tasks (patterns) prefer the cloud.
- **App Check** (reCAPTCHA Enterprise, enforced on AI Logic), **anonymous Auth**, **Firestore** with strict
  security rules (owner-only access, validated fields, only the AI reflection can change later), **Firebase Hosting**.
- React + TypeScript + Vite. The AI module is lazy-loaded so the page opens fast.

**Challenges**
Making the same feature feel identical whether it runs on device or in the cloud: a robust parser for model output,
friendly fallbacks when on-device AI isn't available, and keeping the UI responsive offline.

**What's next**
On-device embeddings for private search across entries, and an Android version with Gemini Nano.

**Links:** App: https://hybrid-journal.web.app · Code: https://github.com/teckyshubham/hybrid-journal · Video: https://youtu.be/icfw1RuN_sI

---

## 6. Word-for-word script (read this while recording)

> **[ ]** = what to do on screen. Plain lines = what to say. About 2 min 45 s at a calm pace.

### Scene 1: The problem (0:00–0:20)
**[ App open, with two earlier entries visible ]**
1. "Hi, I'm Shubham, and this is **Hybrid Journal**."
2. "A journal is the most private thing we write."
3. "But most AI apps send every word you type to a server."
4. "Hybrid Journal is different. Its AI runs **on your own device** whenever it can, and uses the cloud only when it really needs to."

### Scene 2: Private, on-device (0:20–1:00)
**[ Click **Private** at the top ]**
5. "Let me switch to Private mode. In this mode the AI never leaves my laptop."

**[ Paste tonight's entry into the box ]**
6. "I'll write tonight's entry. I couldn't sleep because of a presentation tomorrow."

**[ Click **Save**, then **Reflect** ]**
7. "Now I click Reflect."
8. "This is Gemini Nano, the AI model built right into Chrome, running locally."

**[ Reflection appears. Move the mouse over each part ]**
9. "It gives me a one-line summary,"
10. "my mood, a few tags,"
11. "and a gentle question to help me reflect."

**[ Point at "On this device" ]**
12. "And this label confirms it ran **on this device**. Nothing was sent anywhere."

### Scene 3: Offline (1:00–1:30)
**[ Open the Wi-Fi menu in the top bar and turn Wi-Fi **off** ]**
13. "Now I'll turn off my Wi-Fi completely."

**[ Click **Reflect again** ]**
14. "And reflect again…"
15. "It still works. No internet, and the AI still runs, on device."

**[ Turn Wi-Fi back **on** ]**
16. "That's the power of hybrid AI: it works anywhere."

### Scene 4: Cloud for bigger jobs (1:30–2:05)
**[ Click **Hybrid** at the top ]**
17. "Some jobs are bigger. So I'll switch to Hybrid mode."
18. "In Hybrid, the app tries the device first and falls back to the cloud if it needs to."

**[ Click **Find patterns** ]**
19. "Find patterns reads my recent entries together and looks for themes."

**[ Patterns appear. Point at "In the cloud" ]**
20. "This is a bigger task, so it ran **in the cloud**, using Gemini through Firebase AI Logic."
21. "It noticed that exercise helps me focus, and that stress at work is a pattern, and it gave me one small suggestion."

### Scene 5: How it's built (2:05–2:40)
**[ Switch to VS Code, showing `src/ai.ts`, scrolled to the `INFERENCE` block ]**
22. "Here's how it works."
23. "It's built on **Firebase AI Logic hybrid inference**."
24. "There's one model with three modes: only on device, prefer on device, or prefer the cloud."
25. "Firebase tells us where each answer actually ran, and that drives the label you saw."

**[ Scroll slowly or open `firestore.rules` ]**
26. "It's secured with **App Check**, uses **anonymous sign-in**, and saves entries in **Firestore**,"
27. "with security rules so only *you* can ever read your journal."

### Scene 6: Close (2:40–2:55)
**[ Switch back to the app ]**
28. "Hybrid Journal: private where it matters, and powerful when you need it."
29. "Thanks for watching!"

### Tips while reading
- If Scene 2 shows **"In the cloud"** instead, on-device AI isn't ready yet. Fix it (section 1a) and re-record that scene.
- Line 21 depends on what the AI actually says. Read out **one real line** from the patterns on your screen instead.
- Pause for a second after each click. It's fine if the AI takes 2–3 seconds; just say "and…" while waiting.
