# Owner Pilot Checklist — Aftermath (ConstructEd 2026)

> Only **you** (the project owner) should execute recruitment, consent, and real data collection. Keep any raw CSV containing participant responses **outside Git** (`.gitignore` already excludes `evaluation/*private*`, `evaluation/*raw*`, and `*.local.csv`).

## Live Participant Links
- **Primary Pilot Start (NO hero spoiler):** `https://aftermath-three.vercel.app/labs` → select **Explorer** → **First salary**
- **Guided Demo (for judges / reviewers ONLY, not pre-baseline participants):** `https://aftermath-three.vercel.app/demo`
- **Public App & Source:** `https://aftermath-three.vercel.app` · `https://github.com/Tuxhar01/AfterMath`

## Step-by-Step Owner Actions
1. **Independent blind review (before pilot):** Send [evaluation/BLIND_REVIEW.md](evaluation/BLIND_REVIEW.md) to one educator/peer who has not seen the answer keys. Fix any flagged item before starting student sessions.
2. **Recruit 10–20 consenting adults (18+):** Share [evaluation/WHATSAPP_RECRUITMENT.md](evaluation/WHATSAPP_RECRUITMENT.md). Never offer coercive grades/rewards.
3. **Consent & anonymous IDs:** Share [evaluation/CONSENT.md](evaluation/CONSENT.md). Assign codes `P01`–`P20` and alternate form order **`AB`** / **`BA`** across participants.
4. **Run unassisted session (~12–15 min):**
   - Share [evaluation/PARTICIPANT_INSTRUCTIONS.md](evaluation/PARTICIPANT_INSTRUCTIONS.md) and direct link `/labs`.
   - Do **not** hint or coach during Baseline or Transfer.
   - Ask participants to complete: Baseline → 12-month simulation → one-variable Rewind comparison → Repair (if shown) → unassisted Transfer → **Export JSON/CSV** from the Report page.
5. **Collect short feedback (~3 min):** Share [evaluation/FEEDBACK.md](evaluation/FEEDBACK.md).
6. **Optional delayed retention (48–72 hours later):** Ask willing participants to open `/history` → resume their run → **Delayed Form C**.
7. **Analyze real data locally (outside Git):**
   - Copy `evaluation/pilot-template.csv` to a private path (e.g., `../private-aftermath-pilot.csv`).
   - Fill one row per participant (flag skipped baselines or outside help in `missing_reason`).
   - Run:
     ```bash
     node scripts/evaluate-pilot.mjs ../private-aftermath-pilot.csv
     node scripts/generate-pilot-report.mjs ../private-aftermath-pilot.csv evidence/real-pilot-report
     ```
8. **Report honestly on Devpost:** Include exact `N started`, `N paired`, `N missing`, `N delayed`, adverse/null findings, and sample-size caveats. **Never invent or extrapolate metrics.**

## Current Blockers (Owner Control)
- Independent human blind curriculum review pending.
- Real volunteer pilot has not started yet (`N = 0`).
- Manual NVDA/VoiceOver screen-reader pass pending.
