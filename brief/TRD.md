# Technical requirements / engineering contract

## Architecture

Use React, TypeScript strict, Vite, CSS custom properties, React Router, Zod, IndexedDB via Dexie, Vitest and Playwright. Use a supported Node LTS, pin compatible dependencies in a single npm lockfile, record exact runtime and versions. npm ci, npm run dev, npm run typecheck, npm run lint, npm test -- --run, npm run build, npm run test:e2e must work from README. Use static hosting with SPA fallback, HTTPS and optional same-origin server function. No database or credentials for the core product.

|Layer|Ownership|Forbidden dependency|
|---|---|---|
|src/domain|pure reducers, integer units, comparison, grading|browser, network, clock, UI|
|src/content|versioned lab packages, items, authored feedback, schema validator|component state|
|src/application|commands, state transitions, idempotency, selectors|direct DOM writes|
|src/adapters|local storage transactions, optional explanation client, exports|business arithmetic|
|src/features|routes, views, keyboard behavior, responsive SVG|mutating historical records|
|api/explain|validated lookup of reviewed explanations and optional language model|learner identity or raw session|

Dependencies point inward. Derive all visible numbers, chart labels, exports and feedback from the same selectors. Never read golden.json for production rendering.

## Routes and state

/ → /labs → /run/:id/baseline → /run/:id/step/:n → receipt → /run/:id/compare → /run/:id/repair/:concept → /run/:id/transfer → /run/:id/report. Also /history, /settings, /demo. Receipt can be a nested step state. Restore last valid state on refresh. Deep links require a local run. Unknown IDs offer history or new run. Browser back opens read-only history for committed steps. No URL reveals answers.

State machine — new → baseline or explicit skip → draft → committed → receipt → optional probe/repair → next draft or final transfer → report → optional delayed block. Comparison is a reversible overlay on committed history. Re-enter at the same focus target. Own one active branch per run. Changing future decisions after a fork ends the single-change experiment, label multi-change paths exploratory and list differences. Demo uses a separate namespace, seeded baseline through month three, then guided month four. Offer explicit jump to the documented end-of-year fixture with intervening choices disclosed.

## Data contract

Use branded string IDs, schemaVersion and contentVersion on every persisted aggregate. Validate at all trust boundaries. Store these logical tables with indexes on runId and branchId where applicable.

~~~ts
type Run = {id:string; lab:string; contentVersion:string; schemaVersion:number;
  mode:'guest'|'facilitator'|'demo'; activeBranch:string; phase:string;
  form:'AB'|'BA'; revision:number; createdAt:string; updatedAt:string}
type Branch = {id:string; runId:string; parentId:string|null; forkStep:number|null;
  choices:string[]; sourceRevision:number; label:string}
type Attempt = {id:string; runId:string; branchId:string; itemId:string;
  stage:'baseline'|'prediction'|'probe'|'retry'|'transfer'|'delayed';
  answer:string|null; rationaleId:string|null; confidence:1|2|3|null;
  ordinal:number; assisted:boolean; at:string}
type Item = {id:string; concept:string; prompt:string; unit:string;
  options:string[]; key:string; reasons:Record<string,string>;
  correctReason:string; misconceptionByReason:Record<string,string>;
  worked:string; form:'A'|'B'|'C'|'practice'}
~~~

Store drafts separately by branch and step. Keep immutable committed event IDs and original attempts. Fork copies choice vector with new ID, references prior evidence, creates no new scored attempts during replay. Never duplicate parent attempts in reports. Explicitly record skipped blocks. Use ISO UTC only for ordering and delayed eligibility. No scoring by speed.

On commit validate expected revision, command UUID, choice membership and reachable step. In one transaction append attempt, update choices, increment revision, clear draft and store command result. Duplicate command returns previous result. Reject stale revision and offer reload or copy draft. On quota error keep in memory, show “Changes haven’t been saved” with retry and export. Cache hashed shell and validated content after first online load. Stage updates until run ends or user confirms. Preserve old content for saved runs. Migrate on a copy and verify replay before replacing. Never silently reset. If a version is missing offer export and recover with that version.

## Simulation contract

Implement Lab<State,Choice> with initial(), choices(step), reduce(state,choice,step), metrics(state), explain(before,after), and validate(). Content must define units, fixed events, horizon, permitted options, constraints and source assumptions. Reject duplicate IDs, missing translations for displayed strings, invalid answer keys, nonfinite or unsafe integers and obligations past horizon. No unseeded randomness. Stable option IDs map to reference positions by content version. Model inputs are illustrative, not market data.

Salary v1 — see salary.mjs. Opening ₹12,000, monthly net income ₹30,000, base essentials ₹24,000 excluding all scenario options. Post income, essentials, one-time change and active recurring changes including new bills. Carry signed closing balance. Outstanding is positive magnitude of known future recurring outflows only, never subtracted twice. Display a separate breakdown for each active obligation. Exact integer paise internally. Intl.NumberFormat en-IN, preserve sign and nonzero paise. Zero is neutral. No interest, tax or overdraft charges inferred. Compare B minus A at identical horizons. Keep all future options feasible under the signed-gap model. Do not call a negative balance spendable cash. For non-money labs use exact rational comparisons and round display only.

## Explanation interface and security

POST /api/explain accepts only {labId,contentVersion,conceptId,errorCode,locale:'en'} from allowlists. Server retrieves approved text. Model may select an approved analogy and question by ID, never calculate, change scores or author new facts. Return {analogyId,questionId,source:'assisted'|'authored'}. Reject unexpected keys, unknown IDs or cross-concept responses. Render local text only. Three-second timeout, same-origin checks, minimal payload limit, rate cap, no content logging. Missing key, invalid response, 429 or offline selects authored fallback immediately. Provider secret server-only, no VITE_ secret. Supply .env.example with empty MODEL_API_KEY, MODEL_NAME and disabled flag. Explicit opt-in before any request. Label actual source.

No advertising, analytics SDKs, personal identifiers or free-text upload. Local records are visible to other users of the same browser profile. Explain this before saving, offer session-only mode. Clear records and caches on erase. Export only on explicit action. Escape all strings, no raw HTML injection. Production CSP self by default, disallow framing, objects and remote scripts. Test headers on deployed preview. Build artifacts must contain no keys or pilot exports.

## Operations

Provide preview instructions, environment matrix and rollback by immutable build version. Retain matching content bundles. CI runs schema validation, typecheck, lint, reference parity, unit, browser tests and production build. Block release on failed gates. Budget initial compressed JS ≤250 KB excluding lazy labs, defer optional features. Target LCP ≤2.5 s, CLS ≤0.1, INP ≤200 ms with representative mobile testing. Record lab conditions and field data separately. Replay of 12 steps must complete within 50 ms on documented test device.
