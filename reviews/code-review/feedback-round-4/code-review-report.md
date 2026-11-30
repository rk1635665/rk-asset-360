# My Asset 360 — Flows code review

This document is the platform review for My Asset 360, conducted as part of the Cognite Flows app certification process.

## Path to approval

This review found **0 must-fix item(s)** that block approval. Of round 3's eight Nice items, four are fixed (N5 marker keys, N6 tests, N7 component size, N8 polish), one is partly fixed (N2: in-range updates taken), and three remain by design or upstream (N1 browser walk, N3 large reads, N4 row button). One new Nice item (shortcuts during dialogs). The next step is `flows-design-review`.

### Reviewed commit
`85ffc7470300821c0c62682be8b253ec2b9ebd0b`

Branch `feat/asset-360`. **Plus uncommitted changes**: the redesign and the round-3 fixes are in the working tree and not yet committed. Commit them before submission so the reviewed code has its own SHA.

## Checks performed

- Pulled `flows-review-checks` and `code-quality` again from `cognitedata/builder-skills` (`npx @cognite/cli@latest apps skills pull --skill …`) before scoring; ran every hunt in both (code-quality searches only; no fixes applied).
- Read `vitest.config.ts`, `vitest.setup.ts`, `vite.config.ts`, `eslint.config.mjs`. Inventoried 92 production `.ts`/`.tsx` files and read every non-trivial one (`review-files.md`).
- `npm run lint` (incl. `eslint-plugin-jsx-a11y` recommended), `npx tsc --noEmit`, `aura/no-overriding-styles` as a warning rule.
- `npx vitest run --coverage` with the repo config (includes the axe-core accessibility test).
- `npm outdated --json`, `npm audit --json` (`review-packages.md`).
- Re-checked every round-3 item (`review-findings.md` › Round 3 items, re-checked).

## Test coverage

- Framework: Vitest 4.1.12, v8 coverage, happy-dom 21. 69 test files, **412 passed**, 0 failed, 0 skipped.
- **Coverage scope:** `vitest.config.ts` includes `src/**/*.{ts,tsx}` and excludes only tests, `*.d.ts` and `src/main.tsx`, all allowed. No production code is excluded and no tests are skipped, so the printed number is the full-scope number.

| Metric | Result |
| ------ | -----: |
| Lines | **97.91%** (1127/1151) |
| Statements | 97.42% (1326/1361) |
| Branches | 94.77% (1089/1149) |
| Functions | 95.30% (507/532) |

- Thresholds (80% lines/statements/functions, 75% branches) are enforced in config.
- **Hard gate (≥ 80% full-scope lines): met.**

## Scores

| Area | Criterion | Score | Notes |
| ---- | --------- | ----- | ----- |
| User & customer | 1.1 Known bugs | 4/5 | Error boundaries at app, header, block and dialog level; loading/error/empty on every fetch; long content constrained to cards (regression-tested); duplicate marker keys fixed (`TrendChart.tsx`, test). Remaining: round-4 additions verified in happy-dom only (N1); shortcuts stay active under dialogs (N5). |
| User & customer | 1.3 Packages | 4/5 | 0 critical/high/moderate CVEs; lockfile committed; nothing deprecated; in-range updates taken. Four production deps one major behind, each blocked by a documented peer constraint (N2). |
| User & customer | 1.4 Tests & coverage | 5/5 | Honest full-scope 97.91% lines, no hidden excludes; dedicated tests for every module with logic; integration tests (`App.test.tsx`, `AssetView.test.tsx`) and an axe-core accessibility test (`src/a11y.test.tsx`). View parts are tested through their panel, as documented in `README.md`. |
| User & customer | 1.5 Dead code | 5/5 | Lint (incl. jsx-a11y) and `tsc` clean; no unused files, `any`, console calls, TODOs or commented-out code; no component over 150 lines. |
| User & customer | 1.6 Patterns & testability | 5/5 | Interface-based services injected through `ServicesContext`; host actions, PDF renderer, settings, clock and theme environment through context; `useKeyboardShortcuts` takes its `Document`; narrow `DatapointsClient` interface; two justified `vi.mock` calls. |
| Cognite services | 2.1 DMS query patterns | 5/5 | `/search` for text and list-relation lookups, `retrieve` by ID, `/aggregate` for the activity count, `/list` only for sorted activities with the reason documented (`ActivityService.ts:24`). |
| Cognite services | 2.2 Server-side filter | 5/5 | All filters in the request; the only client-side filter is the status filter over ≤ 1,000 bounded rows. |
| Cognite services | 2.3 Limits & pages | 4/5 | Every read bounded with truncation reported; 1,000-item reads in one request (N3). |
| Cognite services | 2.4 Call rate | 5/5 | Debounced search; one cached query per read shared across header, key figures and blocks; batched labels. |
| Cognite services | 2.5 429 backoff | 5/5 | Shared scheduler: concurrency 8, retries 429/502/503/504 ×3 with exponential backoff, full jitter and `Retry-After` (`src/lib/requestScheduler.ts:62`), unit-tested. |
| Cognite services | 2.6 CDF Raw | N/A | No Raw usage (hunt: none). |
| Brand | 3.1 Aura | 4/5 | Aura components and tokens throughout (0 hex, 0 inline styles, 0 override warnings); `Kbd` for shortcut hints; motion behind `motion-safe:`. Custom pieces on Aura tokens: `RowButton` (N4), key-figure tiles, card surface. |

Average of the 11 scored criteria: **4.64 / 5 (92.7%)**.

## Must fix

None.

## Should fix

None.

## Nice to fix

1. **N1 — Walk the round-4 additions in Fusion** — `src/components/AssetHistoryNav.tsx`, `src/components/AssetSearch.tsx` — 1.1. Check the `/`, `[`, `]` shortcuts, search dismissal, dialogs and dark mode in a browser, and colour contrast in both themes (axe can't measure contrast in happy-dom).
2. **N2 — Majors blocked by peers** — `package.json` — 1.3. React 19 / `react-pdf` 11 when Aura supports React 19; `@cognite/app-sdk` 0.11 with the template's Vite 8 move; `@tanstack/react-table` 9 when Aura's peer allows.
3. **N3 — Smaller first page for big reads** — `src/services/relatedFilter.ts:8`, `src/services/ActivityService.ts:47` — 2.3. Bounded and documented; consider a smaller first page for assets with very many links.
4. **N4 — Custom row button** — `src/components/RowButton.tsx:9` — 3.1. Replace if Aura adds a row-action primitive.
5. **N5 — Pause shortcuts while a dialog is open** — `src/lib/useKeyboardShortcuts.ts`, `src/components/AssetHistoryNav.tsx`, `src/components/AssetSearch.tsx` — 1.1. `[`/`]` currently switch the asset behind an open pop-up (closing it), and `/` targets the search behind the modal.

## Summary

- Must Fix open: 0
- Should Fix open: 0
- Nice Fix open: 5
