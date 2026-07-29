# Flux-State User Study Protocol & Observation Sheet

> **Participant ID:** `P-01`  
> **Date / Time:** `YYYY-MM-DD HH:MM`  
> **Session Log File:** `logs/session_<sessionId>.json`  
> **Biometrics Mode:** `[ ] Off (Default)   [ ] On (Opt-In)`

---

## 1. Pre-Study Questionnaire

1. **How many years of experience do you have with modern web development / IDEs?**
   * [ ] $<1$ year
   * [ ] $1–3$ years
   * [ ] $3+$ years

2. **How often do you rely on AI coding assistants (GitHub Copilot, Cursor, ChatGPT, etc.)?**
   * [ ] Daily / Heavily
   * [ ] Occasionally
   * [ ] Rarely / Never

3. **When you get stuck on a coding task, what is your typical reaction?**
   * [ ] Immediately search Google / StackOverflow / AI
   * [ ] Keep trying variations and backspacing manually for several minutes
   * [ ] Take a break / pause to think

---

## 2. Structured Testing Tasks

Give the participant 15–20 minutes to complete the following tasks in the Flux-State IDE (`http://localhost:5173/editor`):

### Task A: Implement an Array Filtering Utility (5 mins)
* **Goal:** Write a function `filterActiveUsers(users)` that filters objects where `status === 'active'`.
* **Observed Friction Points:**
  * [ ] Keystroke pauses / Dead Zone entry ($>45\text{s}$)
  * [ ] Rapid backspacing / Rage edit bursts
  * [ ] Syntax errors / Syntax hesitation

### Task B: Debug Async Data Fetching Logic (10 mins)
* **Goal:** Fix a buggy async function that fails to handle network errors gracefully.
* **Observed Friction Points:**
  * [ ] Uncaught promise rejection
  * [ ] Multiple backspace cycles
  * [ ] Confusion on error handling placement

---

## 3. Real-Time Assistant Interventions (Log Sheet)

| # | Trigger State (`Crisis`, `Dead Zone`) | Suggestion Intent Shown | Participant Action (`Accepted`, `Dismissed`, `Ignored`) | Time to Action (sec) | Notes / Participant Verbal Comments |
|---|---|---|---|---|---|
| 1 | | | | | |
| 2 | | | | | |
| 3 | | | | | |

---

## 4. Post-Study Feedback & Quantitative Assessment

1. **How natural did the proactive AI intervention timing feel?**
   * [ ] 1 – Very intrusive / Interruptive
   * [ ] 2 – Slightly distracting
   * [ ] 3 – Neutral
   * [ ] 4 – Helpful / Well-timed
   * [ ] 5 – Extremely natural / Saved time

2. **Did the inline code patch insert cleanly at your cursor position without breaking existing code?**
   * [ ] Yes, perfectly
   * [ ] Mostly, minor adjustment needed
   * [ ] No, required manual fixes

3. **How likely would you be to use Flux-State over standard reactive Copilot-style autocomplete?**
   * [ ] 1 – Unlikely
   * [ ] 3 – Undecided
   * [ ] 5 – Very Likely

4. **Qualitative Notes & Qualitative Feedback:**
   > *Participant comments, confusion points, or feature requests...*

---

## 5. Quantitative Session Metrics (Post-Test Analysis)

Run the session analysis script after the participant completes the study:
```bash
node scripts/analyze-session.cjs logs/session_<sessionId>.json
```

**Record Output Values:**
* **Total Session Duration:** `____ min ____ sec`
* **Telemetry Pipeline RTT Latency:** `____ ms` (median)
* **AI Suggestion Acceptance Rate:** `____ %`
* **Median Time to Action (Friction -> Patch Accept/Ignore):** `____ sec`
