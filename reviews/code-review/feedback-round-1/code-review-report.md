# My Asset 360 — Flows code review

This document is the platform review for My Asset 360, conducted as part of the Cognite Flows app certification process.

## Path to approval

This review found **3 must-fix item(s)** that block approval. Once the must-fix items are addressed, re-run `flows-code-review`.

All three come from two choices: vendoring the file viewer (`src/cognite-file-viewer/`) and keeping the test toolchain on vulnerable versions. The app's own code (services, view models, panels) meets the bar. To clear the blockers, either bring the vendored viewer up to the same standard (lint-clean, tested, measured) or replace in-app preview with a lighter path, then upgrade `happy-dom` and document or resolve the `react-pdf` pin.

### Reviewed commit
`6eedc7fc1572cad2757386bc99a530ebe1508aa3`

This is the scaffold's initial commit. All app code reviewed here is **uncommitted** in the working tree on top of it (see S7). Commit the work before the next round so the review pins to the code it describes.

## Checks performed

- Pulled `flows-review-checks` and `code-quality` from `cognitedata/builder-skills` (`npx @cognite/cli@latest apps skills pull --skill …`) before scoring. Ran every hunt in both, including the `code-quality` searches. Applied none of `code-quality`'s fix steps.
- Read `vitest.config.ts`, `vite.config.ts` and `eslint.config.mjs`. Inventoried 84 `.ts`/`.tsx` files and read every non-trivial production file (`review-files.md`).
- `npm run lint`, `npx eslint src/cognite-file-viewer --no-ignore`, `npx tsc --noEmit`.
- `npx vitest run --coverage` with the repo config. Ran it again from a throwaway config that measures all of `src/` except the allowed excludes.
- `npm outdated --json`, `npm audit --json`, and deprecation spot-checks (`review-packages.md`).
- Findings with `file:line`: `review-findings.md`.

## Test coverage

- Framework: Vitest 4.1.10, v8 coverage, happy-dom. 24 test files, **177 passed**, 0 failed, 0 skipped.
- **Coverage scope:** `vitest.config.ts` excludes `src/cognite-file-viewer/**` (`:41`, vendored production code) and `src/__mocks__/**` (`:38`, test support). Neither is on the allowed list, so the repo's printed number (96.94% lines) **does not count**.
- **Full scope** (all `src/**/*.ts(x)` except tests, `*.d.ts`, `src/main.tsx`):

| Metric | Result |
| ------ | -----: |
| Lines | **50.62%** (485/958) |
| Statements | 52.2% (579/1109) |
| Branches | 52.94% (414/782) |
| Functions | 70.27% (253/360) |

- The gap is entirely `src/cognite-file-viewer/` (every file at 0%). App code outside it is well covered: services 93–100%, view models and state at or near 100%, panels 100% lines except `TrendChart.tsx` (60%), `CdfFilePreview.tsx` (25%) and `AssetView.tsx` (91%).
- **Hard gate (≥ 80% full-scope lines): not met.**

## Scores

| Area | Criterion | Score | Notes |
| ---- | --------- | ----- | ----- |
| User & customer | 1.1 Known bugs | 3/5 | Core fetches all have loading/error/empty states and fail per panel (`src/components/Panel.tsx`). No ErrorBoundary (S1). Lists silently capped at 100 (S2), and historical activities without `endTime` shown as Open (S3). No TODOs; effects clean up. |
| User & customer | 1.3 Packages | 2/5 | High CVE in `happy-dom` ≤ 21.0.3 (dev/test). `react-pdf` 9.2.1 is two majors behind 11.1.0 with no documented plan (M3). Moderate CVEs in `vitest` 4.1.10 (S6). Lockfile present, nothing deprecated. |
| User & customer | 1.4 Tests & coverage | 2/5 | 177 passing tests with good per-module depth, but coverage looks high only because `vitest.config.ts:38,41` excludes code. Honest full-scope lines are 50.62% (M1). |
| User & customer | 1.5 Dead code | 2/5 | App code is lean: no unused files, console calls, TODOs, `any` or commented-out code, and `tsc` is clean. But `eslint.config.mjs:40` ignores `src/cognite-file-viewer`, which has 31 lint errors (M2). |
| User & customer | 1.6 Patterns & testability | 4/5 | Services are behind interfaces and injected through `ServicesContext` (`src/services/ServicesContext.ts:44`). Stateless `use*ViewModel` hooks sit over a host-synced state provider. Timers and the clock are injectable (`TimeSeriesService` `now`). No `vi.mock`, no `as unknown as`. Gaps: the vendored viewer uses module-level caches and `Date.now`, and `connectToHostApp` runs twice (N5). |
| Cognite services | 2.1 DMS query patterns | 3/5 | Search uses `instances.search` (`AssetService.ts:36`). Everything else defaults to `instances.list` with filters (`ActivityService.ts:30`, `TimeSeriesService.ts:98`, `FileService.ts:25`, `EquipmentService.ts:23`, `AssetService.ts:56`). DMS docs point `containsAny` lookups over list relations at `/search`, and sorted paging at a cursorable index or `query` (S4). |
| Cognite services | 2.2 Server-side filter | 5/5 | All filtering is in the request (`containsAny` on `assets`, `equals` on `asset`/`parent`, text search, sort on `startTime`). The client only sorts already-bounded pages by name, and label lookups are by ID. |
| Cognite services | 2.3 Limits & pages | 4/5 | Every call has an explicit limit. Activities page by cursor in 25s (`ActivityService.ts:34`); datapoints are aggregated to about 100 points per range. Gap: time series, equipment and files use a fixed 100 with no cursor or "more" indicator (S2). |
| Cognite services | 2.4 Call rate | 4/5 | Search is debounced (300 ms), panel queries are cached by asset key, and label lookups are batched and deduplicated. One duplicate `datapoints/latest` request per time series panel load (N1). |
| Cognite services | 2.5 429 backoff | 3/5 | No `QueuedTaskRunner`/`cdfTaskRunner`, no 429 or `Retry-After` handling. Only TanStack `retry: 1` with default exponential delay and no jitter (`src/main.tsx:15`). Parallelism is small but uncapped (`LabelService.ts:46`) (S5). |
| Cognite services | 2.6 CDF Raw | N/A | No Raw usage (hunt: none). |
| Brand | 3.1 Aura | 4/5 | Aura throughout: Card, Alert, EmptyState, Skeleton, Item, Badge, Breadcrumb, SegmentedControl, Search, Label, Button, Chart. Per-component imports, labelled inputs, `aria-label` on lists and charts, text summary on every chart. Minor: arbitrary values `max-w-[37.5rem]` / `h-[37.5rem]` and a custom `RowButton` (N3). |

## Must fix

1. **M1 — Coverage config hides production code; honest line coverage is 50.62%** — `vitest.config.ts:38`, `vitest.config.ts:41` — 1.4
   `src/cognite-file-viewer/**` (vendored, about 1,300 lines, 0% covered) and `src/__mocks__/**` are in `coverage.exclude`. With only the allowed excludes, lines are 50.62%, below the 80% gate.
   _Impact:_ The in-app document viewer, which customers use to open manuals and drawings, ships with no automated tests. A regression there would reach users unnoticed, and the coverage figure overstates how much of the app is verified.
   Fix options: add tests for the viewer modules (resolution, MIME handling, viewport, annotations) and remove both excludes; or drop the vendored viewer in favour of a lighter preview path that the app's own tests cover.

2. **M2 — ESLint ignores production code with 31 lint errors** — `eslint.config.mjs:40`, `src/cognite-file-viewer/**` — 1.5
   Breakdown: react-hooks/refs ×9 (refs written during render), react-hooks/set-state-in-effect ×2, react-hooks/exhaustive-deps ×1, react-refresh/only-export-components ×2, import/order ×12, import/first ×6. `npm run lint` passes only because the folder is ignored.
   _Impact:_ The React Compiler rules being broken (refs mutated during render, setState in effects) are the kind that cause stale zoom/pan state or extra renders in the document viewer. Hiding them means CI will never catch new ones.

3. **M3 — High-severity CVE and a production dependency two majors behind** — `package.json:58`, `package.json:34` — 1.3
   `happy-dom` ≤ 21.0.3 has two high advisories (GHSA-834v-8h66-3h79 host code execution, GHSA-c8p4-j97h-3vg8 SSRF); fix in 21.0.4. `react-pdf` 9.2.1 is two majors behind 11.1.0. It's pinned to `^9.1.1` by the `integrate-file-viewer` skill, with no documented upgrade plan.
   _Impact:_ The `happy-dom` flaw can run code on a developer or CI machine while tests parse HTML. An unplanned, two-major-old PDF renderer accumulates unpatched issues in the component that renders customer documents.

## Should fix

1. **S1 — No ErrorBoundary** — `src/App.tsx:96` — 1.1. Fetch errors are contained per panel, but a render-time exception (for example from chart or viewer code) unmounts the whole app. Wrap each panel, or at least the asset view, in an error boundary with a retry.
2. **S2 — Silent truncation at 100 linked items** — `src/services/TimeSeriesService.ts:97`, `src/services/EquipmentService.ts:22`, `src/services/FileService.ts:24` — 1.1, 2.3. Return `nextCursor` and show "Load more" or an "N+" count, as the hierarchy and activities panels already do.
3. **S3 — Historical activities shown as "Open"** — `src/viewmodels/useActivitiesPanelViewModel.ts:44`, `src/components/panels/ActivitiesPanel.tsx:44` — 1.1. Activities from 2020 with no `endTime` read as open work. Resolve the SPEC.md clarification, for example by labelling them "No end date" or requiring a recent or future start.
4. **S4 — `instances.list` as the default read path** — `src/services/ActivityService.ts:30`, `src/services/TimeSeriesService.ts:98`, `src/services/FileService.ts:25`, `src/services/EquipmentService.ts:23`, `src/services/AssetService.ts:56` — 2.1. Use `instances.search` with the `containsAny` filter for time series and files, as the DMS docs recommend for reverse lookups over list relations. Use `instances.query` (or confirm a cursorable index on `startTime`) for sorted activity paging.
5. **S5 — No concurrency cap or 429 handling** — `src/main.tsx:15`, `src/services/LabelService.ts:46` — 2.5. Route CDF calls through `cdfTaskRunner`/`QueuedTaskRunner` (see the `dm-limits-and-best-practices` skill), and add backoff with jitter that respects `Retry-After`.
6. **S6 — Moderate CVEs and an outdated host SDK** — `package.json:64`, `package.json:26` — 1.3. Bump `vitest`, `@vitest/coverage-v8` and `@vitest/ui` to 4.1.12. Evaluate `@cognite/app-sdk` 0.11.x (pre-1.0 minors may break).
7. **S7 — Review not pinned to a commit** — repository — process. `HEAD` is the scaffold commit; commit the app in small Conventional Commits so the next round reviews a real SHA.

## Nice to fix

1. **N1 — Duplicate `datapoints/latest` call** — `src/services/TimeSeriesService.ts:116`, `src/viewmodels/useTimeSeriesPanelViewModel.ts:59` — 2.4. Pass the already-fetched latest values into `getTrends`, or share the query.
2. **N2 — Test files don't mirror modules** — `src/components/panels/`, `src/components/CdfFilePreview.tsx` — 1.4. Split `panels.test.tsx` per panel, and cover `TrendChart` formatters (60%) and `CdfFilePreview` (25%).
3. **N3 — Arbitrary values instead of Aura tokens; custom row button** — `src/components/panels/OverviewPanel.tsx:36`, `src/components/panels/FilesPanel.tsx:55`, `src/components/RowButton.tsx` — 3.1.
4. **N4 — Naming and folder layout differ from `code-quality`** — `src/**` — 1.5. `code-quality` asks for kebab-case files, `hooks/utils/contexts` and barrel `index.ts` files. This repo's `CLAUDE.md` uses `*Service.ts` / `use*ViewModel.ts`. Pick one convention and document it.
5. **N5 — Two host handshakes per load** — `src/App.tsx:81`, `src/App.tsx:96` — 1.6. Pass the already-resolved connection to `CogniteSdkProvider` instead of letting both connect.
6. **N6 — Same-typed positional parameters** — `src/lib/format.ts:13` — 1.5. `formatDateRange({ start, end })`.
7. **N7 — Low CVEs via Aura; React one major behind** — `package.json` — 1.3. Track the Aura upgrade that drops the vulnerable katex/mermaid ranges, and plan React 19 with the template.

## Summary

- Must Fix open: 3
- Should Fix open: 7
- Nice Fix open: 7
