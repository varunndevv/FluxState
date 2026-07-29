# Flux-State: Proactive IDE Assistant 🧠💻

**Flux-State is an intelligent development assistant for Monaco Editor that detects when a developer is stuck using real-time editor telemetry (and optional biometric enhancements) to surface contextually anchored AI suggestions before frustration breaks momentum.**

![Flux-State Hero](https://images.unsplash.com/photo-1614850523296-d8c1af93d400?auto=format&fit=crop&q=80&w=2070)

## 🚀 Overview & Vision

Development friction is often silent. When developers hit a logic wall or syntax block, momentum stalls long before they search for external help. **Flux-State** continuously monitors editor telemetry—such as keystroke timing, backspace frequency, pause duration, and cursor velocity—to infer cognitive state (`Flow`, `Warning`, `Crisis`, `Dead Zone`).

When a developer experiences a friction spike or prolonged editing stall, Flux-State's Gemini-powered brain predicts their intent and surfaces an actionable code patch right at their current cursor offset.

### Core Features

* **Editor Telemetry Engine (Primary Signal)**: Evaluates typing intervals, rage-backspacing bursts, cursor movement, and pause durations to classify developer focus state without requiring a camera.
* **Optional Biometric Enhancement (Secondary Layer, Off by Default)**: Toggling `ENABLE_BIOMETRIC_TRACKING` blends in localized, client-side face expression (`face-api.js`) and hand gesture (`MediaPipe`) tracking as weighted inputs to the state engine.
* **Contextually Anchored AI Interventions**: Suggestions are strictly pinned to the active file and line/offset where friction occurred.
* **Intelligent Monaco Insertion**: Smart-Merge logic calculates text overlaps to prevent duplicate code during one-click patch application.
* **Dynamic Theme Shifting & Bento HUD**: The UI physically reacts to developer state—dimming distractions during Flow and highlighting interventions during friction spikes.

---

## 📐 How It Works

Flux-State runs a real-time feedback loop between Monaco Editor telemetry, an state engine, and Google Gemini AI:

```mermaid
flowchart TD
    subgraph Client ["Client Browser (Monaco IDE)"]
        ET[Editor Telemetry\nKeystrokes, Backspaces, Pauses]
        BIO["Optional Biometrics (Webcam)\nface-api.js + MediaPipe\n(OFF BY DEFAULT)"]
        HUD[Bento HUD & Theme Engine]
        PATCH[Monaco Cursor Insertion]
    end

    subgraph Server ["Node.js / Express Backend"]
        SE[State Engine\nFlow / Warning / Crisis / Dead Zone]
        AN[Analytics Logger\nlogs/session_id.json]
    end

    subgraph AI ["AI Pipeline"]
        GEM[Google Gemini 3.6 Flash]
    end

    ET -->|Socket.IO Telemetry Stream| SE
    BIO -.->|Weighted Secondary Signal (Opt-In)| SE
    SE -->|State Updates & Latency RTT| HUD
    SE -->|Triggers Metrics Log| AN
    SE -->|Friction / Dead Zone Trigger| GEM
    GEM -->|Contextual Patch & Inline Hint| PATCH
```

---

## 📊 Analytics & Metrics

Flux-State includes a local telemetry and intervention logger to measure developer assistance efficacy.

### Session Analytics Summary (Sample)

| Metric | Measured Value / Benchmark |
| :--- | :--- |
| **Telemetry Pipeline Latency (Socket.IO RTT)** | `~3.9 ms` median round-trip time |
| **Suggestion Acceptance Rate** | `~60.0% – 100%` across active coding sessions |
| **Stuck-to-Resolution Time** | `~7.0 sec` median time from friction detection to code patch |
| **Primary Classification Drivers** | Keystroke pause duration ($\ge 45\text{s}$), backspace burst frequency |

### Regenerating Metrics Reports
To view metrics from your latest coding session or analyze a specific session log file, run:

```bash
# Analyze the most recent session log in logs/
node scripts/analyze-session.cjs

# Or analyze a specific session JSON file
node scripts/analyze-session.cjs logs/session_<sessionId>.json
```

---

## 🔒 Privacy & Data Guarantee

Flux-State is built with strict privacy-first guarantees:

1. **Local-Only Inference**: All webcam video processing (`face-api.js` and `MediaPipe`) runs 100% locally inside the client browser. No video frames, canvas pixels, or raw facial/hand landmarks are ever recorded or transmitted over the network.
2. **Webcam Off by Default**: Biometric tracking is an opt-in enhancement layer (`ENABLE_BIOMETRIC_TRACKING: false` by default) and is not required for state classification.
3. **Minimal Telemetry Payload**: The Socket.IO stream transmits only derived scalar numbers (mouse velocity, backspace counts, and a calculated 0–100 stress float).
4. **AI Isolation**: Code context sent to Google Gemini contains only current editor text and abstract state labels (e.g. `state_crisis`). Zero biometric data is sent to AI models.

---

## 🛠️ Technology Stack

* **Frontend**: React 19, Vite, Tailwind CSS 4, Framer Motion, Lucide React, Monaco Editor (`@monaco-editor/react`).
* **Biometrics (Opt-in)**: `face-api.js` & `@mediapipe/hands`.
* **Backend**: Node.js, Express, Socket.IO, `dotenv`.
* **AI Provider**: Google Gemini (`@google/generative-ai` `gemini-3.6-flash`).

---

## 📦 Getting Started

### Prerequisites
* Node.js (v18 or higher)
* NPM or Yarn

### Installation & Launch

1. **Clone the Repository**:
   ```bash
   git clone https://github.com/Vanshika-2903/hackathon-.git
   cd hackathon-
   ```

2. **Install Dependencies**:
   ```bash
   npm install
   ```

3. **Configure Environment Variables**:
   Create or verify the `.env` file in the root directory:
   ```env
   GEMINI_API_KEY=your_gemini_api_key_here
   PORT=3000
   ```

4. **Run Development Environment**:
   ```bash
   npm run dev
   ```
   * Frontend available at `http://localhost:5173`
   * Backend API & WebSocket running at `http://localhost:3000`

---
*Refactored from 24-hour hackathon prototype to production portfolio architecture.*
