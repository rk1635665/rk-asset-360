# My Asset 360 — Flows code review

This document is the platform review for My Asset 360, conducted as part of the Cognite Flows app certification process.

## Path to approval

This review found **0 must-fix item(s)** that block approval. The redesign since round 2 (Topbar, asset header, key figures, detail dialogs, DataGrid activities table, maintenance timeline, back/forward history, theme) keeps every round-2 bar. Eight Nice-to-fix items remain. The next step is `flows-design-review`.

### Reviewed commit
`85ffc7470300821c0c62682be8b253ec2b9ebd0b`

Branch `feat/asset-360`. **Plus uncommitted changes**: the redesign is in the working tree and not yet committed. Commit it before submission so the reviewed code has its own SHA.

## Checks performed

- Pulled `flows-review-checks` and `code-quality` again from `cognitedata/builder-skills` (`npx @cognite/cli@latest apps skills pull --skill …`) before scoring, and ran every hunt in both (code-quality searches only; no fixes applied).
- Read `vitest.config.ts`, `vitest.setup.ts`, `vite.config.ts`, `eslint.config.mjs`. Inventoried 75 production `.ts`/`.tsx` files and read every non-trivial one (`review-files.md`).
- `npm run lint`, `npx tsc --noEmit`, `aura/no-overriding-styles` as a warning rule.
- `npx vitest run --coverage` with the repo config.
- `npm outdated --json`, `npm audit --json`, deprecation spot-check on the newly flagged package (`review-packages.md`).
- Re-checked every round-2 item (`review-findings.md` › Round 2 items, re-checked).

## Test coverage

- Framework: Vitest 4.1.12, v8 coverage, happy-dom 21. 57 test files, **373 passed**, 0 failed, 0 skipped.
- **Coverage scope:** `vitest.config.ts` includes `src/**/*.{ts,tsx}` and excludes only tests, `*.d.ts` and `src/main.tsx`, all allowed. No production code is excluded and no tests are skipped, so the printed number is the full-scope number.

| Metric | Result |
| ------ | -----: |
| Lines | **97.81%** |
| Statements | 97.45% |
| Branches | 94.73% |
| Functions | 95.31% |

- Thresholds (80% lines/statements/functions, 75% branches) are enforced in config.
- **Hard gate (≥ 80% full-scope lines): met.**
- Five modules have no same-named test file but are covered through other tests (N6).

## Scores

| Area | Criterion | Score | Notes |
| ---- | --------- | ----- | ----- |
| User & customer | 1.1 Known bugs | 4/5 | Error boundaries at app level, around the header, every block and the open dialog (`src/components/AssetView.tsx`, `src/App.tsx`). Every fetch has loading/error/empty states; reads that hit limits say so; long content is constrained to its card (`Panel.tsx`, regression-tested). Gaps: possible duplicate marker keys (N5), loading-time descriptions and search-dropdown dismissal (N8), new UI verified in happy-dom only (N1). |
| User & customer | 1.3 Packages | 4/5 | 0 critical/high/moderate CVEs, lockfile committed, nothing deprecated. Four production deps one major behind, each blocked by a documented peer constraint; in-range updates for Aura, SDK and recharts (N2). |
| User & customer | 1.4 Tests & coverage | 4/5 | Honest full-scope 97.81% lines with no hidden excludes; integration tests in `src/App.test.tsx`, `src/components/AssetView.test.tsx`. Five modules rely on indirect tests rather than their own file (N6). |
| User & customer | 1.5 Dead code | 5/5 | Lint and `tsc` clean, nothing ignored, no unused files, no `any`, no console calls, no TODOs, no commented-out code. Large components are presentational and split into named parts (N7 is tidy-up only). |
| User & customer | 1.6 Patterns & testability | 5/5 | Services behind interfaces, injected through `ServicesContext`; host actions, PDF renderer, settings, clock and theme environment injected through context. View models are stateless over a shared host-synced provider; queries shared in `src/viewmodels/queries.ts`. Two justified `vi.mock` calls (pdf.js). |
| Cognite services | 2.1 DMS query patterns | 5/5 | `/search` for text and list-relation reverse lookups (`TimeSeriesService.ts:110`, `FileService.ts:52,66`, `EquipmentService.ts:29`, `AssetService.ts:42,66`); `retrieve` for by-ID; `/aggregate` for the activity count (`ActivityService.ts:55`); `/list` only for sorted activities, with the reason documented (`ActivityService.ts:24`). |
| Cognite services | 2.2 Server-side filter | 5/5 | Every filter is in the request (`containsAny`, `equals`, text query, sort). The only client-side filter is the activity status filter over at most 1,000 already-bounded rows. |
| Cognite services | 2.3 Limits & pages | 4/5 | Every read is bounded and truncation is reported; activities now read the newest 1,000 in one request so the table has real page numbers. Search reads still use 1,000 as one page (N3). |
| Cognite services | 2.4 Call rate | 5/5 | Debounced search; one cached query per read shared by header, key figures and panels; labels batched; the key-figure strip adds only the activity count and reuses the related-documents search. |
| Cognite services | 2.5 429 backoff | 5/5 | One shared scheduler caps concurrency at 8 and retries 429/502/503/504 up to 3 times with exponential backoff, full jitter and `Retry-After` (`src/lib/requestScheduler.ts:62`), unit-tested. |
| Cognite services | 2.6 CDF Raw | N/A | No Raw usage (hunt: none). |
| Brand | 3.1 Aura | 4/5 | Aura Topbar, Dialog, DataGrid, Card, Item, Badge, SegmentedControl, Chart; tokens only (0 hex, 0 inline styles, 0 override warnings); chart, decorative and semantic colours used per DESIGN.md; motion behind `motion-safe:`. Custom pieces: `RowButton` (N4) and the button-tiles of the key figures, both on Aura tokens. |

## Must fix

None.

## Should fix

None.

## Nice to fix

1. **N1 — Walk the new UI in Fusion** — `src/components/DetailDialog.tsx`, `src/components/panels/ActivitiesPanel.tsx` — 1.1. Dialogs, the virtualised DataGrid and charts only render for real in a browser. Check every dialog (open, close, Esc, restore from a shared link), table paging and row expand, dark mode, back/forward and the document preview.
2. **N2 — Planned upgrades blocked by peers** — `package.json` — 1.3. React 19 / `react-pdf` 11 when Aura supports React 19; `@cognite/app-sdk` 0.11 with the template's Vite 8 move; `@tanstack/react-table` 9 when Aura's peer allows. Take the in-range Aura, SDK and recharts updates.
3. **N3 — Smaller first page for big reads** — `src/services/relatedFilter.ts:8`, `src/services/ActivityService.ts:47` — 2.3. 1,000-item reads in one request are fine for the sandbox; consider a smaller first page for assets with very many links.
4. **N4 — Custom row button** — `src/components/RowButton.tsx:9` — 3.1. Replace if Aura adds a row-action primitive.
5. **N5 — Stable keys for maintenance markers** — `src/components/panels/TrendChart.tsx`, `src/viewmodels/useTimeSeriesPanelViewModel.ts` — 1.1. Markers are keyed by timestamp and name; two activities with the same name and start would share a key. Carry the activity's instance ID on `TrendMarker` and key by it.
6. **N6 — Same-named tests for five modules** — `DetailDialog.tsx`, `DocumentPreviewDialog.tsx`, `useAppTopbarViewModel.ts`, `useAssetHistoryViewModel.ts`, `queries.ts` — 1.4. Covered indirectly today; `CLAUDE.md` asks for one test file per module with logic.
7. **N7 — Split large component files** — `TimeSeriesPanel.tsx` (197), `TrendChart.tsx` (195), `ActivitiesPanel.tsx` (192), `HierarchyPanel.tsx` (170), `Panel.tsx` (166) — 1.5. None fetches data; moving the card and detail variants to their own files would bring them under 150 lines.
8. **N8 — Small UX polish** — `HierarchyPanel.tsx`, `TimeSeriesPanel.tsx`, `AssetSearch.tsx`, `src/state/viewState.ts` — 1.1. Hide count-based descriptions while loading; close the search dropdown on Escape or an outside click; consider fewer history steps in the shared URL.

## Summary

- Must Fix open: 0
- Should Fix open: 0
- Nice Fix open: 8
