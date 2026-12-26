# Aftermath · Student Pilot Protocol (ConstructEd 2026)

Derived directly from [brief/QA.md](file:///C:/Users/Tushar%20Kumar/Desktop/Aftermath/brief/QA.md). **No participant data has been collected yet.**

## Ethical Guardrails
- Recruit adult student volunteers with informed permission.
- Use fictional scenarios only — no real budgets, bank accounts, or personal financial disclosures.
- Assign anonymous participant codes (e.g., `P01`, `P02`). Never record names or emails in pilot CSVs.
- Explain local browser storage, deletion controls, and intended aggregate reporting before starting.
- Store completed pilot CSV files outside the public repository with a pre-agreed deletion date.

## Procedure
1. Alternate form order **`AB`** / **`BA`** across participants.
2. Administer the **4 starting check items** + **1 applied challenge** without hints or coaching.
3. Ask participants to complete the guided **First Salary** run as a guest (unaided).
4. Administer the **alternate 4-item new-context check** + **1 applied challenge**.
5. Ask two short reflection questions: *"What changed your mind?"* and *"Where would this reasoning fail?"*
6. After **48–72 hours**, offer the **delayed Form C** check.
7. Flag any outside help, skipped blocks, or technical issues in `missing_reason`.

## Analysis
Export rows matching [brief/pilot.csv](file:///C:/Users/Tushar%20Kumar/Desktop/Aftermath/brief/pilot.csv) and run:
```bash
node scripts/evaluate-pilot.mjs path/to/private-pilot.csv
```
Formula: `(post_correct_of_4 − pre_correct_of_4) / 4 × 100` percentage points. Report `N started`, `N paired`, `N missing`, `N delayed`, high-confidence errors, adverse/null findings, and applied challenge rubric (`0/1/2`) separately.
