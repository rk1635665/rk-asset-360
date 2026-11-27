# My Asset 360 — Flows code review

This document is the platform review for My Asset 360, conducted as part of the Cognite Flows app certification process.

## Path to approval

This review found **0 must-fix item(s)** that block approval. All seven Must and Should items from round 1 are resolved; the four remaining items are Nice to fix. The next step is `flows-design-review`.

### Reviewed commit
`dc313be4fd92ce9c0120fc3920fdad0e9cc76bbf`

Branch `feat/asset-360`. The working tree was clean apart from this `reviews/` folder.

## Checks performed

- Pulled `flows-review-checks` and `code-quality` again from `cognitedata/builder-skills` (`npx @cognite/cli@latest apps skills pull --skill …`) before scoring. Ran every hunt in both, including the `code-quality` searches.
- Read `vitest.config.ts`, `vite.config.ts` and `eslint.config.mjs`. Inventoried 109 `.ts`/`.tsx` files and read every non-trivial production file (`review-files.md`).
- `npm run lint`, `npx tsc --noEmit`.
- `npx vitest run --coverage` with the repo config, which now measures the full allowed scope.
- `npm outdated --json`, `npm audit --json` and deprecation spot-checks (`review-packages.md`).
- Re-checked every round-1 item (`review-findings.md` › Round 1 items, re-checked).

## Test coverage

- Framework: Vitest 4.1.12, v8 coverage, happy-dom 21. 47 test files, **263 passed**, 0 failed, 0 skipped.
- **Coverage scope:** `vitest.config.ts:28-30` includes `src/**/*.{ts,tsx}` and excludes only tests, `*.d.ts` and `src/main.tsx`, all allowed. No production code is excluded, so the printed number is the full-scope number.

| Metric | Result |
| ------ | -----: |
| Lines | **98.95%** (665/672) |
| Statements | 98.5% (793/805) |
| Branches | 96.2% (557/579) |
| Functions | 97.87% (323/330) |

- Thresholds (80% lines/statements/functions, 75% branches) are enforced in config.
- **Hard gate (≥ 80% full-scope lines): met.**

## Scores

| Area | Criterion | Score | Notes |
| ---- | --------- | ----- | ----- |
| User & customer | 1.1 Known bugs | 4/5 | Error boundaries contain render crashes per panel and at app level (`src/components/AssetView.tsx:53,56,77`, `src/App.tsx:61`). Every fetch has loading/error/empty states, lists say when they hit the server limit, and activity statuses no longer overclaim. Gap: charts and the PDF viewer are verified in happy-dom only (N1). |
| User & customer | 1.3 Packages | 4/5 | 0 critical/high/moderate CVEs, lockfile committed, nothing deprecated. `react`, `react-pdf` and `@cognite/app-sdk` are one step behind, each blocked by a peer constraint with a documented plan (`README.md:44`) (N2). |
| User & customer | 1.4 Tests & coverage | 5/5 | Honest full-scope coverage of 98.95% lines with no hidden excludes. One test file per service, view model, panel and preview component, and integration tests in `src/App.test.tsx`. |
| User & customer | 1.5 Dead code | 5/5 | Lint and `tsc` are clean with nothing ignored under `src/`. No unused files, no `any`, no console calls, no TODOs, no commented-out code. Naming and folder conventions are documented in `README.md`. |
| User & customer | 1.6 Patterns & testability | 5/5 | All dependencies are injected through context: services, host actions, PDF renderer, settings and clock. Services sit behind interfaces with an injected scheduler and fetch. View models are stateless. There are only two `vi.mock` calls, both justified (pdf.js). |
| Cognite services | 2.1 DMS query patterns | 5/5 | `instances.search` for text search and for reverse lookups over list relations, as the DMS docs recommend (`TimeSeriesService.ts:110`, `FileService.ts:44`, `EquipmentService.ts:29`, `AssetService.ts:66`). `retrieve` for by-ID. `list` only for sorted, cursor-paged activities, with the reason documented (`ActivityService.ts:21`). |
| Cognite services | 2.2 Server-side filter | 5/5 | All filtering is in the request (`containsAny`, `equals`, text query, sort on `startTime`). The client only sorts bounded results. |
| Cognite services | 2.3 Limits & pages | 4/5 | Every read is bounded: activities cursor-page in 25s, search reads cap at 1,000 with a visible note, and datapoints are aggregated to about 100 points. Small tuning remains: search reads use the full 1,000 as one page (N3). |
| Cognite services | 2.4 Call rate | 5/5 | Search is debounced (300 ms) and queries are cached per asset. Label lookups are batched and deduplicated. The duplicate `datapoints/latest` call is gone (`useTimeSeriesPanelViewModel.ts:72`). |
| Cognite services | 2.5 429 backoff | 5/5 | One shared scheduler caps concurrency at 8 (`requestScheduler.ts:27`). It retries 429/502/503/504 up to 3 times (`:28`) with exponential backoff and full jitter, honours `Retry-After`, and caps every wait. Unit-tested in `src/lib/requestScheduler.test.ts`. |
| Cognite services | 2.6 CDF Raw | N/A | No Raw usage (hunt: none). |
| Brand | 3.1 Aura | 4/5 | Aura components and tokens throughout, with per-component imports. The preview height uses the spacing scale (`h-150`), and the prose cap follows DESIGN.md (`max-w-[37.5rem]`). Inputs are labelled, charts carry text summaries, and preview images use the file name as alt text. One small custom control remains, `RowButton` (N4). |

## Must fix

None.

## Should fix

None.

## Nice to fix

1. **N1 — Verify charts and the PDF viewer in Fusion** — `src/components/panels/TrendChart.tsx`, `src/components/preview/PdfDocument.tsx` — 1.1. Tests run in happy-dom, where recharts draws nothing at zero size and pdf.js is mocked. Walk the time series and documents panels in the running app before the design review.
2. **N2 — Planned upgrades blocked by peers** — `package.json:26,32,34`, `README.md:44` — 1.3. Move to React 19 / `react-pdf` 11 when Aura supports React 19. Move to `@cognite/app-sdk` 0.11 with the template's Vite 8 change. Take Aura updates that drop the katex/mermaid advisories.
3. **N3 — Smaller first page for search reads** — `src/services/relatedFilter.ts:8` — 2.3. The 1,000-item search maximum is used as one page. A smaller first page with "Load more" would transfer less for assets with very many links.
4. **N4 — Custom row button** — `src/components/RowButton.tsx:9` — 3.1. Justified because Aura's `Button` has a fixed height. Replace it if Aura adds a row-action primitive.

## Summary

- Must Fix open: 0
- Should Fix open: 0
- Nice Fix open: 4
