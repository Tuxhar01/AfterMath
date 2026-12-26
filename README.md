<div align="center">

<img src="./docs/images/banner.png" alt="Aftermath — What if you chose differently?" width="100%">

<br>

### Learn through the consequences of your decisions.

Make a prediction, experience the outcome, rewind one choice, and discover where your reasoning holds.

<br>

[![Live Demo](https://img.shields.io/badge/Launch_Aftermath-0B3028?style=for-the-badge&logo=vercel&logoColor=white)](https://aftermath-three.vercel.app)
[![Guided Demo](https://img.shields.io/badge/Guided_Demo-C8FA65?style=for-the-badge&logoColor=102E26)](https://aftermath-three.vercel.app/demo)
[![Explore Labs](https://img.shields.io/badge/Explore_Labs-08765C?style=for-the-badge)](https://aftermath-three.vercel.app/labs)

<br>

![React](https://img.shields.io/badge/React-20232A?style=flat-square&logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=flat-square&logo=vite&logoColor=white)
![Three.js](https://img.shields.io/badge/Three.js-141414?style=flat-square&logo=threedotjs&logoColor=white)
![GSAP](https://img.shields.io/badge/GSAP-0E100F?style=flat-square&logo=greensock&logoColor=88CE02)
![Vercel](https://img.shields.io/badge/Vercel-000000?style=flat-square&logo=vercel&logoColor=white)

**Built for ConstructEd 2026**

[Overview](#overview) · [Simulations](#simulations) · [Learning Design](#learning-design) · [Evaluation](#evaluation) · [Getting Started](#getting-started)

</div>

<br>

<img src="./docs/images/01-hero.png" alt="Aftermath interactive financial decision timeline" width="100%">

---

<a id="overview"></a>

## 🎓 Why Aftermath?

A student wants to buy a phone with their first salary.

They can pay ₹21,000 upfront or ₹2,000 every month for a year.

The upfront option costs ₹3,000 less. The calculation is straightforward.

Then an unexpected ₹18,000 expense arrives in April.

**Does knowing which option costs less tell us which decision the student should have made?**

That question is the starting point for Aftermath.

Students can solve a familiar equation and still struggle to recognise when its assumptions change. They can select the correct answer while relying on an incorrect explanation. They can remember a worked example without recognising the same principle in a different situation.

Aftermath makes these differences visible through interactive simulations, controlled comparisons and independent reasoning assessments.

Learners can investigate the consequences of their own decisions and discover why an outcome changed.

---

## 🔄 One decision. Two timelines.

In the First Salary simulation, the learner chooses how to purchase a phone and manages their finances across twelve months.

Both timelines encounter the same emergency.

| Purchase decision | April balance | December balance |
|:------------------|--------------:|-----------------:|
| Monthly instalments | ₹8,800 | ₹30,700 |
| Upfront payment | −₹4,200 | ₹33,700 |

<img src="./docs/images/04-rewind-comparison.png" alt="Comparing financial outcomes after rewinding a purchase decision" width="100%">

The instalment option preserves **₹13,000 more cash in April**.

The upfront option leaves **₹3,000 more by December**.

Both conclusions are correct. They answer different questions.

Through Rewind, learners can change an earlier decision while preserving the relevant surrounding conditions. They can follow both timelines, identify where the outcomes diverge and investigate the relationship between immediate affordability and long-term cost.

> The most interesting question is often what would have happened if one decision had been different.

---

<a id="simulations"></a>

## 🧪 Five interactive simulations

Each laboratory introduces a different reasoning challenge through a familiar situation.

<img src="./docs/images/02-scenario-explorer.png" alt="Aftermath simulation library" width="100%">

| | Simulation | Scenario duration | Concepts |
|:--|:-----------|:------------------|:---------|
| 💳 | **First Salary** | 12 months | Cash flow, cumulative cost, financial trade-offs |
| 💧 | **Campus Water** | 4 days | Stocks, flows, capacity and conservation |
| 📰 | **Newsroom** | 4 rounds | Base rates, conditional probability, precision and recall |
| 🖨️ | **Print Shop** | 4 days | Break-even analysis, margins, demand and waste |
| ⚡ | **Power Grid** | 4 hours | Peak demand, energy consumption and scheduling |

### Four levels of difficulty

| Level | Learning experience |
|:------|:--------------------|
| `01` Observer | Explore the central relationship through a shorter scenario. |
| `02` Explorer | Experience the complete standard simulation. |
| `03` Strategist | Investigate more demanding decisions and constraints. |
| `04` Architect | Work through the most complex scenario configuration. |

**5 simulations × 4 difficulty levels = 20 learning configurations.**

[Explore the simulation library →](https://aftermath-three.vercel.app/labs)

---

## 📸 Inside Aftermath

<table>
<tr>
<td width="50%">

<img src="./docs/images/03-first-salary.png" alt="First Salary simulation" width="100%">

**First Salary**

Investigate the relationship between total cost and available cash.

</td>
<td width="50%">

<img src="./docs/images/05-campus-water.png" alt="Campus Water simulation" width="100%">

**Campus Water**

Observe how storage limits change the consequences of incoming supply.

</td>
</tr>
<tr>
<td width="50%">

<img src="./docs/images/10-newsroom.png" alt="Newsroom simulation" width="100%">

**Newsroom**

Examine how imperfect evidence and base rates influence decisions.

</td>
<td width="50%">

<img src="./docs/images/11-print-shop.png" alt="Print Shop simulation" width="100%">

**Print Shop**

Balance production costs, uncertain demand and unsold inventory.

</td>
</tr>
</table>

### Power Grid

Explore how the timing of electricity consumption affects capacity constraints.

<img src="./docs/images/09-power-grid.png" alt="Power Grid simulation" width="100%">

<details>
<summary><strong>📱 View the mobile experience</strong></summary>

<br>

<div align="center">
<img src="./docs/images/08-mobile-experience.png" alt="Aftermath mobile experience" width="320">
</div>

The mobile interface uses a dedicated arrangement of decision paths, illustrated scenarios and interactive controls to keep the learning experience readable on smaller screens.

</details>

---

<a id="learning-design"></a>

## 🧠 How learning works

Every simulation follows a consistent process.

```mermaid
flowchart LR
    A[Predict] --> B[Decide]
    B --> C[Experience]
    C --> D[Rewind]
    D --> E[Reflect]
    E --> F[Transfer]
    D -. Compare .-> B

    style A fill:#EAF2EB,stroke:#08765C,color:#092E26
    style B fill:#EAF2EB,stroke:#08765C,color:#092E26
    style C fill:#EAF2EB,stroke:#08765C,color:#092E26
    style D fill:#C8FA65,stroke:#08765C,color:#092E26
    style E fill:#EAF2EB,stroke:#08765C,color:#092E26
    style F fill:#0B3028,stroke:#08765C,color:#FFFFFF
```

### 01 · Predict

Learners commit to an expected outcome, select their reasoning and indicate their confidence before seeing the consequences.

### 02 · Decide

They make a choice under realistic constraints, using the information available at that point.

### 03 · Experience

Time advances. Expenses arrive, resources change and earlier decisions begin to affect later outcomes.

### 04 · Rewind

Learners revisit an earlier choice and compare alternative outcomes under controlled conditions.

### 05 · Reflect

Targeted explanations and practice address supported misconceptions and gaps in reasoning.

### 06 · Transfer

An independent assessment introduces the underlying concept in a different context.

The learner must recognise the relationship again.

---

## 🔍 Understanding the reasoning behind an answer

<img src="./docs/images/06-reasoning-assessment.png" alt="Assessment of answers, reasoning and confidence" width="100%">

A correct response can come from several different reasoning processes.

Aftermath examines multiple signals to distinguish them.

| Evidence | What it helps investigate |
|:---------|:--------------------------|
| Answer accuracy | Did the learner reach the expected result? |
| Reasoning | Can they explain why the result follows? |
| Confidence | How certain are they about their understanding? |
| Repeated errors | Does a misunderstanding appear across independent questions? |
| Assisted practice | Can they apply the explanation with support? |
| Independent transfer | Can they recognise the concept in a new context? |

The assessment system can identify a correct answer accompanied by incorrect reasoning.

It also requires corroborating evidence before assigning a supported misconception, reducing the risk of interpreting an isolated mistake as persistent misunderstanding.

### Independent assessment

The assessment design separates several forms of evidence.

- **Baseline** — Initial understanding before instructional feedback.
- **Practice** — Supported opportunities to repair reasoning.
- **Transfer** — Independent application in a different context.
- **Delayed assessment** — A separate form intended to investigate retention.

Assisted responses are excluded from independent performance calculations.

### Learning report

<img src="./docs/images/07-learning-report.png" alt="Aftermath learning evidence report" width="100%">

The report brings together the learner's decisions, reasoning and assessment evidence.

*Screenshots containing assessment results use demonstration sessions.*

---

<a id="evaluation"></a>

## 📊 Evaluation and verification

The evaluation separates mathematical correctness, software reliability and the future investigation of educational effectiveness.

### Verification summary

| Area | Reported result |
|:-----|----------------:|
| Mathematical paths checked | **9,624** |
| Counterfactual isolation checks | **12/12** |
| Authored assessment items | **57** |
| Synthetic validation sessions | **600** |
| Synthetic behavioural profiles | **10** |
| Educational logic validation checks | **24/24** |
| Lab-level combinations tested | **20/20** |
| Unit tests | **43/43** |
| Responsive viewport configurations | **17** |
| Browser engines tested | **3** |

<img src="./docs/images/evaluation/validation-scorecard.svg" alt="Automated validation scorecard" width="100%">

### Mathematical correctness

The simulation engines were checked across 9,624 paths.

| Simulation coverage | Paths checked |
|:--------------------|--------------:|
| First Salary reference scenarios | 9,216 |
| Additional salary configurations | 200 |
| Campus Water | 52 |
| Newsroom | 52 |
| Print Shop | 52 |
| Power Grid | 52 |
| **Total** | **9,624** |

The reported verification found zero failures across these checks.

Controlled rewind tests also examined whether alternative decisions preserved the intended surrounding conditions.

[Read the mathematical validation report →](./evaluation/COUNTERFACTUAL_VALIDATION.md)

<details>
<summary><strong>View mathematical coverage and lab-level verification</strong></summary>

<br>

<img src="./docs/images/evaluation/math-coverage.svg" alt="Mathematical verification coverage" width="100%">

<img src="./docs/images/evaluation/lab-matrix.svg" alt="Laboratory and difficulty coverage matrix" width="100%">

</details>

### Synthetic behavioural validation

The automated evaluation uses reproducible response patterns to exercise educational logic under different conditions.

The profiles include:

- Correct conceptual reasoning.
- Correct answers supported by incorrect explanations.
- Persistent misconceptions.
- Overconfident incorrect responses.
- Underconfident correct responses.
- Random guessing.
- Improvement following instructional assistance.
- Repeated identical errors.
- Incomplete sessions.
- Consistently high-performing responses.

The validation suite executed 600 synthetic sessions using the fixed seed `20261227`.

It examined misconception detection, assisted-response exclusion, assessment separation, missing-data handling and evaluator calculations.

<img src="./docs/images/evaluation/diagnostics.svg" alt="Synthetic behavioural validation results" width="100%">

[Automated evaluation methodology →](./evaluation/AUTOMATED_EVALUATION.md)

[Educational validation report →](./evaluation/EDUCATIONAL_VALIDATION.md)

> [!IMPORTANT]
> All 600 sessions are synthetic software-validation exercises.
>
> No human participant study has been completed. These results provide evidence about application behaviour. They do not establish student learning gains or educational effectiveness.

### Future human evaluation

A proposed study would investigate whether controlled rewind helps learners apply concepts independently.

The evaluation design includes baseline assessment, simulation exposure, instructional practice, independent transfer and delayed assessment.

A subsequent controlled comparison could examine learners who receive the same scenarios with and without the rewind mechanic.

- [Proposed human study](./evaluation/FUTURE_HUMAN_STUDY.md)
- [Validation limitations](./evaluation/VALIDATION_LIMITATIONS.md)
- [Assessment item audit](./evaluation/ITEM_LEVEL_AUDIT.md)
- [Complete automated audit](./PHASE15_AUDIT.md)

---

## ⚡ Performance and accessibility

Aftermath is designed to run in a modern browser without requiring an account or a live AI service.

### Production Lighthouse results

| Category | Desktop | Mobile |
|:---------|--------:|-------:|
| Performance | 100 | 91 |
| Accessibility | 100 | 100 |
| Best Practices | 100 | 100 |
| SEO | 100 | 100 |

<img src="./docs/images/evaluation/performance.svg" alt="Production Lighthouse performance measurements" width="100%">

These figures are median homepage scores from three production Lighthouse runs per device profile during the performance audit.

They are laboratory measurements. Real-world performance may vary by device, network and browser.

### Implementation highlights

- Route-level code splitting.
- Approximately 173 KB of initial gzipped JavaScript in the latest audited build.
- Lazy-loaded 3D laboratory scenes.
- Local progress persistence.
- Offline recovery after resources have been cached.
- Responsive layouts and mobile-specific compositions.
- Reduced-motion support.
- Automated accessibility checks.

Cross-browser testing covers Chromium, Firefox and WebKit.

Manual assistive-technology testing remains part of the proposed future validation work.

---

## 🏗️ Architecture

Aftermath separates simulation rules, educational assessment and visual presentation.

This allows the mathematical engines to be tested independently and enables controlled comparisons between alternative decisions.

```mermaid
flowchart TD
    UI[React Interface] --> APP[Application Logic]
    APP --> SIM[Simulation Engines]
    APP --> EDU[Assessment and Diagnosis]
    APP --> STORE[Local Persistence]

    EDU --> BANK[Authored Assessment Bank]
    EDU --> FEEDBACK[Instructional Feedback]

    STORE --> DB[(IndexedDB)]
    FEEDBACK -. Optional .-> API[Explanation API]

    SIM --> REPORT[Learning Evidence]
    EDU --> REPORT

    style UI fill:#0B3028,color:#FFFFFF,stroke:#08765C
    style APP fill:#C8FA65,color:#092E26,stroke:#08765C
    style REPORT fill:#0B3028,color:#FFFFFF,stroke:#08765C
```

### Design principles

**Deterministic simulations**

Identical inputs and events produce reproducible outcomes.

**Controlled comparisons**

Alternative timelines preserve the relevant conditions needed to investigate a decision.

**Local-first storage**

Progress and history can remain on the learner's device.

**Independent assessment**

Practice and instructional assistance are separated from independent evaluation.

**Optional AI integration**

Core scoring and simulation behaviour operate independently of external language models.

---

## 🛠️ Technology stack

| Technology | Purpose |
|:-----------|:--------|
| [React](https://react.dev/) | Component-based application interface |
| [TypeScript](https://www.typescriptlang.org/) | Typed simulation and assessment logic |
| [Vite](https://vite.dev/) | Development server and production bundling |
| [GSAP](https://gsap.com/) | Timeline animation and interaction |
| [Three.js](https://threejs.org/) | Interactive 3D laboratory scenes |
| [SVG](https://developer.mozilla.org/en-US/docs/Web/SVG) | Illustrations and explanatory diagrams |
| [Dexie.js](https://dexie.org/) | IndexedDB storage and local persistence |
| [Vitest](https://vitest.dev/) | Unit and logic testing |
| [Playwright](https://playwright.dev/) | End-to-end and cross-browser testing |
| [axe-core](https://github.com/dequelabs/axe-core) | Automated accessibility checks |
| [Vercel](https://vercel.com/) | Hosting and serverless deployment |

---

<a id="getting-started"></a>

## 🚀 Getting started

### Prerequisites

- Node.js compatible with the project's Vite version
- npm
- Git

### Clone the repository

```bash
git clone https://github.com/Tuxhar01/AfterMath.git
cd AfterMath
```

### Install dependencies

```bash
npm ci
```

### Start the development server

```bash
npm run dev
```

Open the local URL printed by Vite in your terminal.

The core application requires no API key.

### Create a production build

```bash
npm run build
```

### Preview the production build

```bash
npm run preview
```

<details>
<summary><strong>Optional explanation service configuration</strong></summary>

<br>

The application supports an optional server-side explanation integration.

The default production experience uses authored explanations.

See [`.env.example`](./.env.example) for configuration.

```env
EXPLAIN_ENABLED=false
```

Keep all model credentials on the server. Never commit private environment variables or API keys.

</details>

---

## ✅ Testing and reproducibility

### Application checks

```bash
npm run typecheck
npm run lint -- --max-warnings=0
npx vitest run
npm run build
```

### Mathematical reference verification

```bash
node brief/check.mjs
```

### Assessment bank audit

```bash
node scripts/audit-items.mjs
```

### Reproduce synthetic validation

```bash
node scripts/run-synthetic-validation.mjs
node scripts/generate-phase15-charts.mjs
```

### Verify the empty pilot template

```bash
node scripts/evaluate-pilot.mjs evaluation/pilot-template.csv
```

An empty pilot template should report zero participants and withhold outcome measurements.

### End-to-end testing

Install the required browser binaries.

```bash
npx playwright install
```

Run the browser test suite.

```bash
npx playwright test
```

Run an individual browser project.

```bash
npx playwright test --project=chromium
```

---

## 🔒 Privacy and security

Aftermath supports learning without mandatory registration.

- Local progress and history storage.
- No mandatory external AI service.
- Server-side handling of optional model credentials.
- Content Security Policy and production security headers.
- CSV export protection against spreadsheet formula injection.
- Separation of synthetic validation data and future participant records.

Users should treat exported learning records as private information.

Raw participant responses and private credentials should remain outside source control.

---

## 📁 Repository guide

```text
AfterMath/
├── api/                  Optional serverless functionality
├── brief/                Reference specifications and checks
├── docs/
│   └── images/           Product screenshots and evaluation charts
├── evaluation/           Educational audits and study methodology
├── public/               Static assets and offline resources
├── scripts/              Validation and evaluation utilities
├── src/                  Application source and simulation logic
├── tests/                End-to-end verification
├── PHASE15_AUDIT.md      Automated validation summary
├── package.json          Dependencies and scripts
├── vercel.json           Deployment configuration
└── README.md
```

---

## 📚 Documentation

| Document | Description |
|:---------|:------------|
| [Automated evaluation](./evaluation/AUTOMATED_EVALUATION.md) | Synthetic behavioural profiles and validation methodology |
| [Educational validation](./evaluation/EDUCATIONAL_VALIDATION.md) | Assessment and instructional logic |
| [Counterfactual validation](./evaluation/COUNTERFACTUAL_VALIDATION.md) | Mathematical correctness and rewind isolation |
| [Item-level audit](./evaluation/ITEM_LEVEL_AUDIT.md) | Review of authored assessment items |
| [Validation limitations](./evaluation/VALIDATION_LIMITATIONS.md) | Scope and unresolved questions |
| [Future human study](./evaluation/FUTURE_HUMAN_STUDY.md) | Proposed educational effectiveness study |
| [Evaluation protocol](./evaluation/PILOT_GUIDE.md) | Participant study preparation |
| [Verification summary](./PHASE15_AUDIT.md) | Consolidated automated test results |

---

## 🗺️ Roadmap

### Implemented

- [x] Five interactive simulation laboratories
- [x] Four difficulty levels
- [x] Prediction and confidence assessment
- [x] Controlled decision rewind
- [x] Misconception identification
- [x] Targeted instructional practice
- [x] Independent transfer assessment
- [x] Local history and offline recovery
- [x] Automated mathematical verification
- [x] Synthetic behavioural validation
- [x] Public production deployment

### Future work

- [ ] Independent educator review
- [ ] Human participant evaluation
- [ ] Controlled comparison of rewind effectiveness
- [ ] Empirical assessment-form calibration
- [ ] Delayed retention studies
- [ ] Regional-language support
- [ ] Expanded assistive-technology testing
- [ ] Additional interdisciplinary simulations

---

## 🤝 Development and AI disclosure

Aftermath was developed for **ConstructEd 2026**.

ChatGPT and Google Antigravity assisted with planning, implementation, debugging, automated testing, visual refinement and documentation.

The simulation engines, assessment calculations and counterfactual comparisons use deterministic application logic.

The public prototype operates without a live generative AI dependency.

---

<div align="center">

<img src="./docs/images/logo.svg" alt="Aftermath" width="52">

### What if you chose differently?

Explore the consequences. Revisit the decision. Understand what changed.

[**Launch Aftermath ↗**](https://aftermath-three.vercel.app) &nbsp; · &nbsp; [Guided Demo](https://aftermath-three.vercel.app/demo) &nbsp; · &nbsp; [Explore Labs](https://aftermath-three.vercel.app/labs)

<sub>Aftermath · ConstructEd 2026</sub>

</div>
