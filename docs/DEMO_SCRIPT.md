# 🎬 Hybrid Journal: shot-by-shot demo script (about 2 min 50 s)

> **How to read this:** each scene has **🖥 SHOW** (what's on screen), **🖱 DO** (your exact clicks),
> and **🎙 SAY** (word for word). ⏱ is the target time. Record **one scene per clip** and join them afterwards.

---

## Before you press record (15 minutes, off camera)

| # | Do this | Why |
|---|---|---|
| 1 | Open **https://hybrid-journal.web.app** in your normal Chrome | This is the Chrome that has Gemini Nano |
| 2 | Click **Private**, write `test`, **Save**, **Reflect**. Check it says **"On this device"**, then delete it | Proves on-device AI works *before* you record. If it fails: `chrome://flags/#prompt-api-for-gemini-nano` → Enabled → Relaunch |
| 3 | Save these two "earlier" entries (any mode):<br/>• *Long day at work. The launch slipped again and I felt frustrated, but lunch with a friend helped. I want to sleep earlier this week.*<br/>• *Went for a run in the morning. Felt calm and focused all day. Finished the design review early.* | So **Find patterns** has something to read |
| 4 | Copy tonight's entry to the clipboard:<br/>*Couldn't sleep last night. Kept thinking about the presentation tomorrow. Made tea at 2am and wrote down everything on my mind, which helped a little.* | You paste instead of typing on camera |
| 5 | Chrome: **⌘ +** twice (125% zoom), **⌘ Shift B** (hide bookmarks), close other tabs | Readable, clean frame |
| 6 | Mac: turn on **Do Not Disturb**, hide the Dock (**⌥ ⌘ D**) | No pop-ups in the video |
| 7 | VS Code: open the `Hackaton` folder, open `src/ai.ts` and `firestore.rules` in two tabs, zoom in (**⌘ +** ×2) | Ready for the code scene |
| 8 | Make sure the **Wi-Fi icon** is visible in the top menu bar | You'll turn it off on camera |
| 9 | Drink water, read the SAY lines aloud once | Smooth voice |

**Record with:** **⌘ Shift 5** → *Record Selected Portion* (box around Chrome) → *Options* → Microphone: **MacBook Microphone** → **Record**. Stop with the **■** in the menu bar. Clips save to the Desktop.

---

## Scene 1: The hook ⏱ 0:00–0:15

🖥 **SHOW:** The app, mode switch at the top, the two earlier entries below. Mouse still.

🖱 **DO:** Nothing. Slowly move the mouse over the title as you speak.

🎙 **SAY:**
> "Hi, I'm Shubham, and this is **Hybrid Journal**.
> A journal is the most private thing we write, yet most AI apps send every word to a server.
> Hybrid Journal runs its AI **on your own device** whenever it can, and uses the cloud only when it really needs to."

---

## Scene 2: Private, fully on-device ⏱ 0:15–0:55

🖱 **DO:** Click **Private** at the top. Hover over it for a second so the hint shows.

🎙 **SAY:**
> "I'll switch to **Private** mode. In this mode, the AI is never allowed to leave my laptop."

🖱 **DO:** Click in the *"What's on your mind?"* box → **⌘ V** to paste tonight's entry → click **Save**.

🎙 **SAY:**
> "Here's tonight's entry. I couldn't sleep because of a presentation tomorrow."

🖱 **DO:** Click **Reflect** on the new entry. Wait for the answer (2–3 s; say "and…" if it's slow).

🎙 **SAY:**
> "When I click Reflect, **Gemini Nano**, the AI model built into Chrome, reads it right here on my machine."

🖱 **DO:** As the reflection appears, move the mouse over each part: summary → mood pill → tags → question.

🎙 **SAY:**
> "It gives me a one-line summary, my mood, a few tags, and a gentle question to think about."

🖱 **DO:** Point the mouse at the **"On this device"** label and hold for 2 seconds.

🎙 **SAY:**
> "And this label comes straight from Firebase. It confirms the answer was made **on this device**. Nothing was sent anywhere."

---

## Scene 3: It works offline ⏱ 0:55–1:20

🖱 **DO:** Click the **Wi-Fi icon** in the top menu bar → switch Wi-Fi **off**. Keep the menu open for a second so viewers see it.

🎙 **SAY:**
> "Now I'll turn my Wi-Fi off completely."

🖱 **DO:** Click **Reflect again** on the same entry. Point at **"On this device"**.

🎙 **SAY:**
> "And reflect again… It still works. No internet at all, and the AI still answers, on device."

🖱 **DO:** Turn Wi-Fi back **on**. **Wait about 5 seconds** until it reconnects before the next scene.

🎙 **SAY:**
> "That's the point of hybrid AI: it works anywhere."

---

## Scene 4: Hybrid, device first, cloud for big jobs ⏱ 1:20–1:55

🖱 **DO:** Click **Hybrid** at the top.

🎙 **SAY:**
> "Now Hybrid mode. Small jobs try the device first, and big jobs go to the cloud."

🖱 **DO:** Click **Reflect again** on tonight's entry. Point at **"On this device"**.

🎙 **SAY:**
> "A single entry is a small job, so it still runs **on device**."

🖱 **DO:** Click **Find patterns**. When the patterns box opens, point at **"In the cloud"**.

🎙 **SAY:**
> "But **Find patterns** reads all my recent entries together. That's a bigger job, so it uses **Gemini in the cloud**, through the same Firebase AI Logic call."

🖱 **DO:** Highlight one real sentence from the patterns text with the mouse.

🎙 **SAY:** *(read one real line from your screen, for example:)*
> "It noticed that exercise helps me focus and that work stress keeps coming up, and it gave me one small suggestion."

---

## Scene 5: How it's built ⏱ 1:55–2:35

🖥 **SHOW:** VS Code, `src/ai.ts`.

🖱 **DO:** Scroll to **lines 15–18** (the `INFERENCE` block) and select them.

🎙 **SAY:**
> "Here's the core. It's built on **Firebase AI Logic hybrid inference**.
> One model, three modes: **only on device**, **prefer on device**, and **prefer in cloud**, mapped to Private, Hybrid and Cloud."

🖱 **DO:** Scroll to **line 46** and select `response.inferenceSource`.

🎙 **SAY:**
> "Firebase tells us where every answer actually ran, and that's what drives the label you saw."

🖱 **DO:** Switch to the `firestore.rules` tab.

🎙 **SAY:**
> "It's protected with **App Check**, uses **anonymous sign-in**, and saves entries in **Firestore**, with security rules so only *you* can ever read your journal. It's also hosted on **Firebase Hosting**."

---

## Scene 6: Close ⏱ 2:35–2:50

🖥 **SHOW:** Back to the app in Chrome. Make the address bar `hybrid-journal.web.app` visible.

🖱 **DO:** Nothing. Mouse still.

🎙 **SAY:**
> "Hybrid Journal: **private where it matters, powerful when you need it.**
> Try it at hybrid-journal.web.app. Thanks for watching!"

---

## If something goes wrong

| Problem | Fix |
|---|---|
| Scene 2 says **"In the cloud"** | Nano isn't ready. Check `chrome://on-device-internals`, fix it, then re-record only Scene 2 |
| Private mode shows an error | Same as above: the flag isn't on, or the model is still downloading |
| **Find patterns** fails | Wi-Fi isn't back yet. Wait 10 s and click again (cut the failure out) |
| You stumble on words | Pause 2 s, then repeat the sentence. Cut the mistake when editing |
| Video is over 3:00 | Shorten Scene 5 (skip the `firestore.rules` tab) |

## Joining the clips (iMovie, 5 minutes)
1. iMovie → **Create New → Movie** → drag the 6 clips from the Desktop in order.
2. Trim the silent start and end of each clip (drag the clip edges).
3. Optional: add a title card *"Hybrid Journal: #BuildHybridAI"* at the start (**Titles** tab).
4. **File → Share → File** → 1080p → save.
5. Upload to YouTube (Public or Unlisted) and paste the link into Devpost. Submission text is in `DEMO_VIDEO.md`, section 5.
