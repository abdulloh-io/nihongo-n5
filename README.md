<div align="center">

<img src="docs/icon.png" alt="Nihongo N5" width="120" height="120" />

# 五 Nihongo N5

### Start learning Japanese and prepare for JLPT N5 — completely offline

🌐 **[Open the live project](https://abdulloh-io.github.io/nihongo-n5/)**

**1,038 words · 300 kanji · 25 lessons · 1,749 exercises · 200 exam questions · 275 audio files · 3 UI languages**

[![Python 3](https://img.shields.io/badge/Python-3.x-3776AB?logo=python&logoColor=white)](https://www.python.org/)
[![Windows](https://img.shields.io/badge/Windows-1--click%20start-0078D6?logo=windows&logoColor=white)](https://github.com/abdulloh-io/nihongo-n5)
[![JLPT N5](https://img.shields.io/badge/JLPT-N5-E60012)](https://www.jlpt.jp/e/about/levelsummary.html)
[![Offline](https://img.shields.io/badge/works-offline-1B7F4B)](https://github.com/abdulloh-io/nihongo-n5)
[![Languages](https://img.shields.io/badge/UI-ENG%20%7C%20UZB%20%7C%20RUS-1D3A6D)](https://github.com/abdulloh-io/nihongo-n5)
[![Code: MIT](https://img.shields.io/badge/code-MIT-F5C542)](LICENSE)
[![Content: CC BY 4.0](https://img.shields.io/badge/content-CC%20BY%204.0-3B82F6)](CONTENT-LICENSE)
[![Stars](https://img.shields.io/github/stars/abdulloh-io/nihongo-n5?style=social)](https://github.com/abdulloh-io/nihongo-n5/stargazers)

</div>

<br>

![Nihongo N5 home screen](docs/screenshots/home.png)

> **An independent learning project.** The grammar order follows the general sequence of *Minna no Nihongo Shokyu I*, but all materials were written for this project and are **not copies of any textbook**. The project is not affiliated with or endorsed by the publishers.

---

## ✨ What's inside

| | Feature | Details |
| :--- | :--- | :--- |
| 🗣️ | **Kana from scratch** | Hiragana, katakana, dakuten, ゃ・ゅ・ょ and short review |
| 📖 | **1,038 words / 25 lessons** | Kana → word → romaji → translation, search, flashcards, drills and mistake list |
| 🈶 | **300 kanji** | On/kun readings, examples, lessons, drills and a writing board (counts strokes, does not check stroke order) |
| 📐 | **25 grammar lessons** | **1,749 original exercises** (63–77 per lesson): explanations, examples, audio, reading questions and review |
| 🧭 | **3 book-based routes** | Genki I (12 sections), Minna no Nihongo I (25), TRY! JLPT N5 (25) — original content, not textbook scans |
| 📝 | **JLPT N5 mock exam** | **200 original questions** in 5 parts · **20 variants × 50 questions** (10 vocab / 10 kanji / 18 grammar / 6 reading / 6 listening) |
| 🎧 | **275 MP3 recordings** | Synthesized Japanese speech (Microsoft Edge voices Nanami & Keita) + **13 Slow Japanese Café videos** |
| 🔒 | **100% offline** | Progress stays in your browser; no account, no packages, no build step |

---

## 📸 Screenshots

<table>
  <tr>
    <td width="50%" align="center"><b>Home & course map</b><br><img src="docs/screenshots/home.png" alt="Home screen"></td>
    <td width="50%" align="center"><b>Kanji cards & writing</b><br><img src="docs/screenshots/kanji.png" alt="Kanji section"></td>
  </tr>
  <tr>
    <td width="50%" align="center"><b>Learning routes</b><br><img src="docs/screenshots/courses.png" alt="Course map"></td>
    <td width="50%" align="center"><b>Listening</b><br><img src="docs/screenshots/listening.png" alt="Listening section"></td>
  </tr>
</table>

---

## 🚀 Quick start

You need **Python 3** (3.14 works too) and a **modern browser**. No packages, no build, no sign-up.

### Windows — double-click to start (recommended)

1. Unzip the whole archive.
2. Make sure **Python 3** is installed.
3. Double-click **`START-NIHONGO-N5.vbs`** in the project folder. It locates Python via `python` and `py -3`, launches `serve.py` hidden in the background, picks the first free port in **8081–8100**, and opens the browser once the server responds. If the app is already running on one of these ports, no second server is started.
4. Double-click **`STOP-NIHONGO-N5.vbs`** in the same folder to stop it. It uses the saved process ID and terminates **only this project**, leaving other Python windows alone.

Runtime files are written next to the VBS scripts: `server-port.txt` (chosen port), `server-pid.txt` (process ID) and `server.log` (startup error details, if any). Busy port 8081 is not a problem — the port is chosen automatically.

### Manual launch (any OS with Python 3)

```sh
# from the project root
python3 serve.py
```

The server tries ports starting at `8081`, prints the chosen one and writes it to `server-port.txt`. Open `http://localhost:<chosen-port>`. Without `serve.py`:

```sh
python3 -m http.server 8081
```

You can also open `index.html` directly in Chrome, Edge or Firefox, then pick the interface language: **ENG / UZB / RUS**. A local server is preferred for reliable address-bar navigation and some browser features.

> All study sections, audio and illustrations work **offline**. An internet connection is only needed for YouTube videos in the Listening section; a direct YouTube link is provided if the embedded player fails to load.

---

## 🧭 Three learning routes

These are **three routes named after three books — not three downloaded textbooks**. There are no page scans or copied exercises.

| Route | Sections | What opens |
| :--- | ---: | :--- |
| **Genki I · self-study** | **12** | 12 original topic sections, each linked to a lesson of the main course |
| **Minna no Nihongo I · core course** | **25** | All 25 main lessons with their own explanations, exercises and illustrations |
| **TRY! JLPT N5 · exam practice** | **25** | 25 original practice sections leading to the linked main-course lessons; not a digital copy of TRY! |

---

## 🗂 Project structure

```text
nihongo-n5/
├── index.html                 # entry point
├── serve.py                   # Python 3 local server: free port 8081+, no-cache, port/PID files
├── START-NIHONGO-N5.vbs       # Windows: one-click start
├── STOP-NIHONGO-N5.vbs        # Windows: stop only this server
├── app/
│   ├── js/                    # UI, home, vocab, kanji, grammar, test, audio, video cards
│   └── css/main.css           # styling, responsive layout, light & dark themes
├── content/
│   ├── vocab.js, kanji.js, grammar.js, course-*.js   # course data
│   ├── tests.js               # 200-question bank & 20 variants
│   ├── i18n.js, i18n-data.js  # UI and translations (ENG / UZB / RUS)
│   └── anime-data.js          # Slow Japanese Café video catalogue
├── assets/
│   ├── audio/                 # 275 local MP3 recordings
│   ├── art/                   # lesson & card illustrations
│   ├── book-covers/           # route cover thumbnails
│   ├── anime/                 # local video thumbnails
│   └── fonts/                 # fonts (OFL)
├── docs/screenshots/          # README screenshots
├── tests/validate-course.js   # course integrity check
├── LICENSE                    # MIT (code)
├── CONTENT-LICENSE            # CC BY 4.0 (content)
└── THIRD-PARTY-NOTICES.md     # attribution & third-party licences
```

## ✅ Validate the course

No packages to install:

```sh
node tests/validate-course.js
```

Checks lesson and exercise counts, question uniqueness, and presence of audio, covers and video thumbnails.

## 💾 Progress & backup

Progress (XP, level, streak) is stored locally in your browser and never uploaded. Click the level widget to **export progress to JSON** and import it on another device. Clearing browser data erases saved progress, so keep a backup.

---

## 📄 Licences & attribution

| Component | Licence | File |
| :--- | :--- | :--- |
| Program code | MIT, © abdulloh-io | [`LICENSE`](LICENSE) |
| Study texts, translations, exercises | CC BY 4.0 | [`CONTENT-LICENSE`](CONTENT-LICENSE) |
| Kanji readings & stroke counts (KANJIDIC2) | CC BY-SA 4.0, EDRDG | [`licenses/EDRDG-LICENSE.txt`](licenses/EDRDG-LICENSE.txt) |
| Fonts Noto Sans JP, Klee One, Onest | SIL OFL 1.1 | [`licenses/OFL.txt`](licenses/OFL.txt) |
| Illustrations & audio | see details | [`THIRD-PARTY-NOTICES.md`](THIRD-PARTY-NOTICES.md) |

Audio recordings are synthesized speech (Microsoft Edge voices Nanami & Keita), not human voice actors. Slow Japanese Café videos belong to their creator and are embedded via YouTube; no video copies are stored in this project.

---

<div align="center">

Made with ❤️ for everyone starting Japanese
<br>
**Author:** [@abdulloh-io](https://github.com/abdulloh-io) · [Repository](https://github.com/abdulloh-io/nihongo-n5)
<br>
<sub>If this helped you, star the repo on GitHub ⭐</sub>

</div>
