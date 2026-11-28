# 📊 Data Analysis with Python

### **Interactive Teaching Platform by Himanshu Gaur**

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![Python](https://img.shields.io/badge/python-3.8%2B-blue.svg)
![Platform](https://img.shields.io/badge/platform-web-orange.svg)
![Pyodide](https://img.shields.io/badge/runtime-Pyodide%20WebAssembly-10b981.svg)
![Status](https://img.shields.io/badge/status-live-green.svg)

A **zero-build**, browser-based interactive platform for learning Data Analysis with Python. Runs entirely on static HTML, CSS, and modular ES6 JavaScript with **in-browser Python execution (Pyodide)**, auto-checked coding challenges, real-time Chart.js & Leaflet visualizations, and universal cross-device support across **Mobile, PC, Smart TVs, and Arcade/Gamepad** setups.

---

## 🚀 Quick Start

### **Option 1: Static Server / Hosting (Recommended for Pyodide)**

Because browser WebAssembly (`Pyodide`) requires HTTP/HTTPS, serve the folder locally or deploy directly to GitHub Pages, Netlify, or Vercel:

```bash
python3 -m http.server 8000
```

Then open `http://localhost:8000` in any modern browser.

### **Option 2: Enable Live Grammy Analytics (Optional)**

For powering the real-time Kaggle Grammy data engine:

```bash
pip install -r requirements_new.txt
python grammy_server.py
```

The platform automatically detects the backend at `http://localhost:5000` and switches to **Live Data Mode** (falling back cleanly to sample data when offline).

---

## ✨ Key Features

### **🐍 In-Browser Python & Auto-Checked Challenges**
* **Lazy-Loaded Pyodide Runtime**: Click **▶ Run** on any Python code block or challenge to execute real Python (`numpy`, `pandas`, `scipy`) directly in the browser—zero server required.
* **Inline Code Editor & Mac-Style Window Chrome**: Edit any snippet in place with Tab indentation, `Ctrl/Cmd+Enter` execution, syntax highlighting via **Prism.js**, and one-click **↺ Reset**.
* **Pandas DataFrame Previews**: `pd.DataFrame` outputs render as clean, scrollable HTML tables alongside `stdout`.
* **21 Auto-Checked Challenges**: Every core module (`Topics A–H`, `Topics 1–10`, `3B`, `Merging`) includes `assert`-based grading, **💡 Hint**, a **🔓 Show Solution** unlock after 2 failed attempts, and streak celebrations.

### **📈 Progress Tracking & Bento Dashboard**
* **Home Bento Dashboard**: Live SVG completion ring, **Continue Learning** shortcut, challenge streak counter, and quick-jump module pills.
* **Persistent Mastery (`localStorage`)**: Tracks completed topics, solved challenges, sidebar checkmarks (`✓`), and the floating progress pill (`X/21 Done`).

### **🎨 High-Craft Editorial Tech UI**
* **Dark-First Obsidian (`#09090b`)** default with **AMOLED / Light** theme cycling, `Space Grotesk` display headings, `JetBrains Mono` code typography, and an atmospheric dot-grid canvas.
* **Interactive Hero Showcase**: Live-toggling Python/chart preview with animated border beam, mouse-reactive constellation canvas, and animated KPI counters.
* **Collapsible Navigation & Split-Pane Mode**: Collapsible sidebar module groups, sticky topic sub-navigation (**Theory / Code / Challenge**), and **◫ Split View** (`>= 1024px`) to pin the challenge editor beside lesson notes.
* **Command Palette**: Press `Ctrl/Cmd+K` or `/` from anywhere to search topics and code examples.

### **🌐 Universal Cross-Device Compatibility**
* **Mobile & Touch**: `44px+` touch targets, `100dvh` viewport sizing, zero horizontal overflow, and responsive toolbars (`<= 480px`).
* **Smart TV & 10-Foot UI**: Automatic scaling (`1800px+` / `2400px+`) with overscan safe-area padding and high-contrast `:focus-visible` rings.
* **Keyboard, TV Remote & Arcade/Gamepad**: `ArrowUp` / `ArrowDown` focus navigation, `[` / `]` topic switching, `Escape` modal/editor exit, and **Gamepad API** support (D-Pad/Stick navigate, `A` select, `B` back, `LB/RB` switch topics).
* **Readability & Lite Mode**: Header `A-` / `A+` text scaling and **⚡ Lite** low-power/high-contrast toggle (disables blur & animations for older TVs or embedded browsers).

---

## 📚 Curriculum & Capstones

| Module | Topics | Key Concepts |
| :--- | :--- | :--- |
| **00 · Foundations** | Topics `A–I` | Python syntax, types, lists/tuples, sets/dicts, binary types, control flow, functions, libraries |
| **01 · Principles** | Topics `1–4`, `3B` | CSV/JSON/SQLite ingestion, NumPy arithmetic, slicing, hypothesis testing, array memory |
| **02 · Aggregation** | Topics `5–7`, `7b` | Pandas DataFrames, GroupBy, multi-aggregation, merging & joins |
| **03 · Analysis** | Topics `8–10` | Data integrity & cleaning, WEO rolling volatility, Trade Matrix pivot tables |
| **04 · Capstones** | Advanced | Chart.js visualisations, Kendrick Lamar Narrative Arc, Grammy Analytics (Kaggle), Real-World Pipelines, Geospatial Leaflet Maps |

---

## 📂 Project Structure

```text
├── index.html              # Semantic HTML & topic panels
├── css/
│   └── styles.css          # Editorial Tech design system, cross-device & responsive rules
├── js/
│   ├── app.js              # Routing, hashchange sync, theme cycle, Chart.js & Easter Eggs
│   ├── search.js           # Command Palette (Ctrl+K / /)
│   ├── pyodide-runner.js   # Lazy-loaded Pyodide execution, Prism highlight & DataFrame tables
│   ├── challenges.js       # 21 auto-checked Python challenges with hints & solution unlock
│   ├── progress.js         # Persistent topic/challenge mastery & streak tracking
│   ├── device-nav.js       # Keyboard, TV D-Pad & Gamepad/Arcade Stick navigation
│   ├── ui-redesign.js      # Bento dashboard, collapsible sidebar, sub-nav, split-pane & A-/A+
│   └── razzle.js           # Hero constellation canvas, KPI counters, 3D tilt & confetti
├── grammy_server.py        # Optional Flask backend (Kaggle MLCroissant)
├── grammy_server_new.py    # Updated Flask server variant
├── requirements.txt        # Python dependencies
├── requirements_new.txt    # Updated Python dependencies
├── QUICKSTART.md           # Quick start guide
└── README.md               # Project documentation
```

---

## 🐣 Hidden Easter Eggs

The platform hosts **10 Secret Modes** waiting to be discovered:

| Secret Mode | Trigger Code | Effect |
| :--- | :--- | :--- |
| **Matrix Rain** | Type `matrix` | 🟢 Digital rain overlay |
| **Cinema Mode** | Type `action` | 🎬 Focus mode (hides UI) |
| **Disco Mode** | Toggle Theme 5x | 🕺 Funky colors & strobe |
| **Snake Game** | Click "Python" in Title 10x | 🐍 Playable Canvas Snake |
| **Gravity Failure** | Shift+Click "Get Started" | 🌌 Physics simulation |
| **Retro Win95** | Click "2026" (Footer) 3x | 💾 Windows 95 Brutalist theme |
| **Confetti** | Click Progress Pill 7x | 🎉 Celebration explosion |
| **Hidden Terminal** | Press `~` 3x | 💻 Hacker console (try `help`) |
| **Logo Fly** | Click Sidebar Logo 5x | 🚁 Logo animation |
| **Dev Commentary** | Click Name (Sidebar) 5x | 🎙️ Developer tooltips |

---

## 🔒 Privacy and Security

* No analytics or tracking
* Offline-capable static architecture (except optional Pyodide CDN & Grammy Flask backend)
* User progress and preferences stored locally in `localStorage`

## 📄 License and Attribution

**Author:** Himanshu Gaur · **License:** [MIT](LICENSE)

**Open-Source Libraries Used:** Tailwind CSS · Chart.js · Leaflet · PapaParse · Prism.js · Pyodide
