# Aftermath · Facilitator Pilot Guide (ConstructEd 2026)

Target: 10–20 consenting adult student volunteers. Primary lab: **First salary (Explorer)**. Evaluate other labs separately.

## Standardized Procedure
1. Review [CONSENT.md](CONSENT.md) and assign an anonymous code (`P01`, `P02`, …). Store any code mapping offline outside the repo.
2. Alternate form order **`AB`** / **`BA`** across participants.
3. Open `/labs` directly (avoiding the landing-page December reveal before baseline).
4. Share [PARTICIPANT_INSTRUCTIONS.md](PARTICIPANT_INSTRUCTIONS.md). Do not coach, hint, or define concepts during baseline/transfer.
5. Participant completes: **Baseline** → **Simulation (12 months)** → **One-variable rewind comparison** → **Interactive repair (if flagged)** → **Unassisted transfer**.
6. Collect [FEEDBACK.md](FEEDBACK.md) (~3 minutes).
7. After **48–72 hours**, invite participant to complete the **delayed Form C** check (`/run/:id/delayed`).
8. Record anonymous metrics in a private copy of `pilot-template.csv` (outside git) and run:
   ```bash
   node scripts/evaluate-pilot.mjs path/to/private-pilot.csv
   ```
   Flag any outside help, skipped blocks, or technical failures in `missing_reason`.
