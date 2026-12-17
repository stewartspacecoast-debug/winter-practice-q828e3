# Winter Break Worksheets

A small **static website** (plain HTML + JavaScript, no build step, no server code) that gives two Brevard County students **one new worksheet per subject per day** for winter break:

* **Ethan, grade 5:** Math, Reading/ELA, Science, Social Studies
* **Keira, grade 7:** Math, Reading/ELA, Science, Civics (Grade 7 Civics EOC standards)

Each child has a **separate login**. A separate **Parent Dashboard** shows both kids together. Progress syncs across devices through **Supabase**. If Supabase isn't configured, the app runs in demo mode and saves progress in the browser only.

* Answers are **graded instantly**. Types: multiple choice, numeric (accepts `3/4`, `1 3/4`, `0.75`, `$4.50`, commas…), short exact answer, ordered pair, and ordered list.
* A wrong answer shows a **step-by-step "How to do it" reteach box right under the question**, then the student retries. (Math retries are a *fresh problem of the same kind*; other subjects retry the same question with the choices reshuffled.) After 2 misses a "Got it, move on" button appears so one hard question never blocks finishing.
* Every question carries its **standard code** (e.g. `MA.5.NSO.2.1`).
* Worksheets **unlock by date**; a **day picker** lets the student catch up on earlier days.
* Progress is saved in **localStorage** (cache/offline copy) and synced to **Supabase** after every answer and worksheet completion when Supabase is configured (see below).
* **Login screen:** tiles for Ethan, Keira and Parent, plus a **Sign out** button in the header.
* **Parent Dashboard** (`#/parent`), for the parent only. It has:
  * summary cards for each child (worksheets completed, first-try accuracy, full days done, day streak, top gaps)
  * per-child tabs showing scores by subject, a mastery table by standard, and a day-by-day grid
  * a *Preview all days* toggle, which unlocks links to any day's worksheets in answer-key view
  * JSON export for one or both kids, and a reset for each child

## Signing in

| Who | Supabase mode | Demo mode (no Supabase config) |
|---|---|---|
| Ethan | username `ethan` + password (Supabase user `ethan@winterpractice.local`) | tap the Ethan tile |
| Keira | username `keira` + password (Supabase user `keira@winterpractice.local`) | tap the Keira tile |
| Parent | username `parent` + password (Supabase user `parent@winterpractice.local`) | Parent PIN (ask the family; the repo stores only a salted SHA-256 hash of it) |

In Supabase mode, each person's role comes from the `profiles` table. A student can open only their own worksheets. Only the parent can open `#/parent`. Row Level Security enforces this in the database (see `supabase/schema.sql`).
* **`data/weights.json`** biases which standards get picked. Weights are plain numbers: **3 = gap**, **2 = medium**, **1 = strength**, **1.5 = no data**, **0 = off**. See "Changing the weights" below.

## Run it locally

```bash
python3 -m http.server 8765        # or: npm run serve
# open http://localhost:8765/
```

It must be opened over `http://` (not by double-clicking `index.html`) because it loads the JSON files in `data/`.

Handy URL switches (for testing / parents):

| URL | What it does |
|---|---|
| `/?today=2026-12-25` | Pretend today is that date (tests unlocking) |
| `/?unlock=all` | Unlock every day (preview) |
| `/#/parent` | Parent Dashboard (parent sign-in required) |
| `/#/parent/keira` | Parent Dashboard, Keira tab |
| `/#/preview/keira/2026-12-21/math` | Parent answer-key view of one worksheet |
| `/#/ws/2026-12-21/math` | Direct link to one worksheet |

Check the content any time with `node tools/audit.js` (builds all 60 worksheets for each child and verifies codes, answers, reteach text, duplicates, and the share of questions from high-weight standards).

## Winter break dates used

Brevard Public Schools 2026-27 calendar: **winter break Monday Dec 21, 2026 through Monday Jan 4, 2027; students return Tuesday Jan 5, 2027** (15 calendar days, so 15 daily worksheet sets × 4 subjects = **60 worksheets**). Weekends and Dec 25 / Jan 1 are included on purpose so every day of break has something; edit `breakStart` / `breakEnd` in `data/config.json` to change the range (the number of worksheets follows automatically).

Sources: [myschooldates.com BPS 2026-27](https://myschooldates.com/brevard-public-schools-calendar/2026-2027), [Space Coast Daily, Aug 9 2026](https://spacecoastdaily.com/2026/08/brevard-public-schools-prepares-to-welcome-students-back-to-class-on-monday/), [USA TODAY Network Florida county list, Dec 1 2026](https://www.news-press.com/story/news/state/2026/12/01/florida-schools-christmas-break-calendars-by-county/93029318007/), [Yahoo/Florida Today](https://www.yahoo.com/news/articles/mark-calendars-see-brevards-26-090554406.html). The district's own calendar page is <https://www.brevardschools.org/events>. Please double-check it once; these dates were confirmed through secondary sources.

## What is in each worksheet

### Ethan (grade 5)

| Subject | Questions/day | How it is built |
|---|---|---|
| Math | 10 | `js/gen-math.js`: **48 generators covering all 36 MA.5 benchmarks**; every problem is computed fresh (seeded), with numbers-specific worked steps. About 60% of the questions come from gap-weighted standards. |
| ELA | 8 | One short original passage + 4 questions (`bank-ela.js` → 15 passages / 60 questions), then 4 stand-alone items with their own mini-text (65 items). Daily sets are kept short. |
| Science | 8 | `bank-science.js`: 93 items over 35 SC.5 benchmarks (Nature of Science, Earth & Space, Physical, Life). Even weights. |
| Social Studies | 8 | `bank-ss.js`: 88 items over 31 SS.5 benchmarks (exploration → colonies → American Revolution, plus geography, civics, economics). Even weights. |

**Totals: 60 worksheets, 510 question slots (150 Math + 120 each of ELA / Science / Social Studies).**
Distinct questions across the break: Math 150 (all unique, generated) · ELA 120 (no repeats) · Science 93 and Social Studies 88 in the hand-written banks, so some science and social-studies slots late in the break reuse an earlier question (the engine only reuses after a standard's bank runs out, and picks the least-used one). Adding more bank items removes the repeats automatically.

All content (passages, questions, explanations) was written for this app. Please skim it before sharing the link; it is a scaffold, not teacher-reviewed material.

### Keira (grade 7)

| Subject | Questions/day | How it is built |
|---|---|---|
| Math | 10 | `js/gen-math7.js`: **73 procedural generators covering 34 MA.7 benchmarks**. Each problem has its standard code, a step-by-step reteach, and a fresh retry problem. |
| ELA | 8 | 1 original passage + 4 questions, then 4 stand-alone items. `js/bank7-ela.js`: **15 distinct passages / 60 passage questions + 69 stand-alone items**. |
| Science | 8 | `js/bank7-science.js`: **124 items over 34 SC.7 benchmarks**. Even weights. |
| Civics | 8 | `js/bank7-civics.js`: **125 items covering all 40 SS.7.CG benchmarks**. Even weights. |

**Totals per child: 60 worksheets, 510 question slots.** Keira's standards use targeted focus weights (3 = gap, 2 = medium, 1 = standard practice): her Geometry standards are weighted 3 and math `highShare` is 0.5, so about 5 of her 10 daily math questions are Geometry. Edit `data/weights-g7.json` to change that. Grade-7 sources are listed in `STANDARDS.md`.

## Supabase setup (cross-device sync)

1. Create a free account at <https://supabase.com>, then create a project.
2. In **SQL Editor**, run all of `supabase/schema.sql`. It creates `profiles` and `worksheet_progress`, turns on Row Level Security, and adds the policies. Students can read and write only their own rows. The parent can read, write and delete every row. Signed-out visitors can't access either table.
3. In **Authentication -> Users -> Add user**, create three users with **Auto Confirm User** checked: `ethan@winterpractice.local`, `keira@winterpractice.local`, `parent@winterpractice.local`. Each password must be at least 6 characters.
4. Run the **PROFILE LINKS** block at the bottom of `schema.sql` again. It links each login to its role. The check query at the end should list 3 rows.
5. Put the **Project URL** and the **publishable / anon key** in `data/supabase-config.json`:
   ```json
   { "url": "https://<project-ref>.supabase.co", "anonKey": "<publishable or anon key>" }
   ```
   Both the new `sb_publishable_...` keys and the older JWT-style `anon` keys work. The publishable key is designed to be public in browser apps. Data access is controlled by Row Level Security, not by hiding this key. Never put a *secret* / `service_role` key here.
6. Reload the site. The login tiles now ask for a password, and the header shows the sync status.

How sync works: `js/sync.js` loads supabase-js v2 from the jsDelivr CDN as an ES module, so there's no build step. It saves progress to `worksheet_progress` (one row per student, day and subject) shortly after each answer and on completion, and loads it at sign-in. If the same worksheet changed on two devices, the copy with the newest `payload.updatedAt` wins. When the device is offline, changes stay queued in localStorage and are sent once it's back online. Leaving `url` / `anonKey` empty switches the app to demo mode.

## Changing the weights

Open `data/weights.json`. No code change, no rebuild:

```jsonc
"standards": { "MA.5.NSO.2.1": 3, "MA.5.NSO.1.1": 1, ... }   // bigger number = more questions
"domains":   { "MA.5.FR": 1, "MA.5.GR": 1, ... }              // multiplier for a whole domain (e.g. set MA.5.FR to 2)
"subjects":  { "math": { "questions": 10, "highShare": 0.6, "highThreshold": 3 }, ... }
```

* `3` = gap, `2` = medium, `1` = strength, `1.5` = no data, `0` = off.
* `highShare` guarantees about that fraction of a worksheet comes from standards with weight ≥ `highThreshold` (set it to `0` to use plain weights).
* `balance: true` makes a standard slightly less likely each time it has been used so everything is still covered.
* Worksheets are re-drawn from these numbers each time the page loads, so **change weights before the break starts** (or before a day's worksheet has been done; a finished worksheet keeps its saved score and shows a "worksheet was changed" note).

Current numeric settings (see `STANDARDS.md` for the full table):

* **Math gaps (weight 3):** NSO.2.1, 2.2, 1.3, 1.4, 1.5; FR.1.1, 2.1, 2.2, 2.4; AR.1.2, 1.3, 2.3, 3.2; GR.1.2, 2.1, 3.3, 4.1, 4.2; M.1.1; DP.1.2. **Medium (2):** AR.3.1. **Strength (1):** NSO.1.1, 1.2, 2.3, 2.5; FR.2.3; M.2.1; AR.1.1, 2.1, 2.2, 2.4; GR.3.2; DP.1.1. Remaining math standards not listed above are weight 1.5 (no data).
* **ELA gaps (3):** R.3.2, R.2.4, R.1.2, R.1.3, R.1.1. **Medium (2):** R.3.3, R.2.3, R.3.1, V.1.3. **Strength (1):** R.2.2, R.2.1, V.1.2, R.1.4.
* **Science and Social Studies** are even (weight 1).

## Adding or editing questions

* **Grade 7 content:** the same formats apply in `js/gen-math7.js` and `js/bank7-*.js`. Standards go in `data/standards-g7.json` and `data/weights-g7.json`.
* **Grade 5 Math:** add a generator in `js/gen-math.js` with `add('MA.5.XX.N.N', (r) => ({ type, prompt, answer, reteach: [...] }))`. `r` is a seeded random helper (`r.int(a,b)`, `r.pick(list)`, `r.shuffle(list)`).
* **Science / Social Studies / ELA stand-alone:** add a line using the helpers in `js/bank-helpers.js`, e.g. `mc('SC.5.P.9.1', 'Question?', 'Correct answer', ['wrong 1','wrong 2','wrong 3'], 'Step 1 || Step 2 || Step 3')`. (Also `sa(...)` for short exact answers and `num(...)` for numbers.)
* Add the standard to `data/standards.json` and `data/weights.json` if it is a new code, then run `node tools/audit.js`.

## Hosting

This is a static site. Publish the project root as-is (no build command). GitHub Pages is configured from the `main` branch root. `netlify.toml`, `_headers`, `robots.txt`, and `.nojekyll` are included for other hosts if needed.

The site sends `noindex` headers and `robots.txt` so search engines skip it, but **anyone with the link can open the public repository and the site**. Progress is kept in Supabase (protected by sign-in and Row Level Security) and in each browser's localStorage. It is not stored in this repo.

## Standards and sources

Standards (official text lives at these locations; the app uses short summaries and our own questions):

* **Math, Florida B.E.S.T. Standards for Mathematics (Grade 5, `MA.5.*`)**: CPALMS 2026-07 edition PDF <https://cpalmsmediaprod.blob.core.windows.net/uploads/docs/standards/best/ma/bestmath202607.pdf> (also <https://cdn.fldoe.org/core/fileparse.php/18736/urlt/StandardsMathematics.pdf>). Grade 5 emphasis areas from that document: multi-digit multiplication/division, fraction & decimal operations, coordinate plane, volume, and mean. FLDOE B1G-M Grade 5 instructional guide: <https://www.fldoe.org/academics/standards/subject-areas/math-science/mathematics/bestmath.stml>.
* **ELA, Florida B.E.S.T. Standards for ELA (Grade 5, `ELA.5.*`)**: <https://cdn.fldoe.org/file/7539/elabeststandardsfinal.pdf>; effective Dec 2025 rule text at <https://flrules.org/gateway/readRefFile.asp?filename=B.E.S.T.+ELA+Standards+2025_Clean+6A-1.09401.pdf&refId=18865>.
* **Science, NGSSS (Grade 5, `SC.5.*`)**: benchmarks and the *Grade 5 Statewide Science Assessment Test Item Specifications*, <https://flfast.org/content/contentresources/en/Grade%205%20Statewide%20Science%20Test%20Item%20Specifications.pdf> (5th grade is the Science SSA year; the specs list the tested benchmarks and content limits, e.g. no hypotheses, no particle model for SC.5.P.8.1). Overview: <https://www.fldoe.org/accountability/assessments/k-12-student-assessment/science.stml>.
* **Social Studies, NGSSS / FL Social Studies Standards (Grade 5, `SS.5.*`)**: <https://cpalmsmediaprod.blob.core.windows.net/uploads/docs/standards/best/ss/ssstandards202607.pdf> (grade 5 = U.S. history from early peoples and exploration through the Revolution and early republic, plus geography, civics, economics).

What Brevard covers by mid-year (what could be verified from public sources):

* **Social Studies:** Brevard's Grade 5 Social Studies pacing page lists the chapters *Global Movement, Connections and Consequences → A Changing Continent → (Holocaust education) → The Road to War → The American Revolution → Forming a New Government → A Growing Nation* (<https://sites.google.com/a/share.brevardschools.org/brevard-elementary-social-studies-2-0/grade-5>). The linked pacing PDF was not readable here. As a public proxy for timing, Flagler Schools' 2025-26 pacing guide puts geography, early peoples, exploration and the thirteen colonies in Q1 and the Revolution (SS.5.A.5.1-5.8, SS.5.CG.1.1, 2.1) in Q2 (<https://resources.finalsite.net/images/v1752765171/flaglerschoolscom/nx4m3ollylfftv2twfl0/Grade5SSPacingGuide.pdf>). So the SS bank leans on exploration → colonies → Revolution.
* **Science:** Brevard elementary uses STEMscopes (K-5) and Penda Learning (3-6) per <https://sites.google.com/a/share.brevardschools.org/online-textbooks/elem-science>. No public Grade 5 pacing guide found, so the app draws from the benchmarks the state assesses in Grade 5 (see Science SSA specs above).
* **ELA:** Brevard's ELA site follows the B.E.S.T. ELA standards (<https://sites.google.com/share.brevardschools.org/bps-ela-prek-6/florida-standards>) and the district reading plan names Benchmark Advance for K-5.
* **Math:** Brevard's grade-5 expectations folder exists (<https://www.brevardschools.org/documents/departments-and-programs/curriculum/grade-level-expectations/5th-grade/577459>) but its pacing documents were not readable here. The district says pacing guides were revised summer 2026 (<https://brevardschools.community.highbond.com/document/871e79b0-573b-4f45-8ae6-6ec54bb6638a/>). All 36 MA.5 benchmarks are in the generators; daily mix is driven by the numeric weights, not by a public pacing calendar.
* Public pacing guides were **not** treated as authoritative for Brevard's exact weeks. Ask the classroom teacher for the current pacing guide if you want to align the daily order with school.

## Project layout

```
index.html              app shell (hash-routed single page)
css/style.css
js/util.js              seeded RNG, fraction math, answer parsing, grading
js/gen-math.js          grade 5 Math problem generators (all MA.5 benchmarks)
js/bank-helpers.js      mc()/sa()/num() authoring helpers
js/bank-science.js  js/bank-ss.js  js/bank-ela.js    grade 5 question banks
js/gen-math7.js         grade 7 Math generators (MA.7)
js/bank7-science.js  js/bank7-civics.js  js/bank7-ela.js    grade 7 question banks
js/engine.js            builds all worksheets deterministically from banks + weights (per student)
js/sync.js              sign-in + progress storage (Supabase sync, localStorage cache/fallback)
js/app.js               UI: login, day picker, worksheet player, parent dashboard
data/config.json        first names, grades, break dates, subjects, seeds
data/weights.json       grade 5 per-standard / per-domain weights (edit me)
data/weights-g7.json    grade 7 weights (targeted focus weights)
data/parent-gate.json   salted SHA-256 hash for the parent PIN used in demo mode (no plain PIN)
data/standards.json     grade 5 standard code -> short title / domain / subject
data/standards-g7.json  grade 7 standards
data/supabase-config.json  Supabase project URL + publishable/anon key (empty = demo mode)
supabase/schema.sql     tables, Row Level Security policies, profile links
tools/audit.js          content audit for both kids (node)    tools/e2e-multi.js  headless browser test (optional)
STANDARDS.md            full standards + weights table
netlify.toml _headers robots.txt .nojekyll         host-ready config
```

## What's left / ideas

* Teacher/parent review of the content (reading levels, wording, answer keys) and confirmation of the Brevard calendar from brevardschools.org.
* More Science / Social Studies questions to remove the late-break repeats; Science/SS weights once those subjects have data.
* Optional: printable PDF worksheets, a "gap standards" review day, more passage-based items, audio read-aloud.
* Accessibility pass (screen reader labels on the coordinate-plane SVG are minimal).
