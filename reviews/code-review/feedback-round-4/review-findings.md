# Findings: My Asset 360 — round 4

Reviewed: working tree on `feat/asset-360`, HEAD `85ffc7470300821c0c62682be8b253ec2b9ebd0b` plus the uncommitted work since round 3 (fixes for every round-3 Nice item that could be fixed in code, vendor chunk split, keyboard shortcuts, jsx-a11y lint and an axe test). Checks pulled fresh from `cognitedata/builder-skills` (`flows-review-checks`, `code-quality`) with `npx @cognite/cli@latest apps skills pull`; same content as round 3.

## Config inspected

- Coverage config file(s): `vitest.config.ts` (`coverage.include: ['src/**/*.{ts,tsx}']`, `coverage.exclude: ['**/*.test.{ts,tsx}', '**/*.spec.{ts,tsx}', '**/*.d.ts', 'src/main.tsx']`, thresholds lines/statements/functions 80, branches 75).
- Production paths excluded from coverage: **none**.
- Tests excluded from the test run: **none** (`test.exclude` adds only `.claude/**`, `.agents/**`).

## Searches

| Check | Hits (file:line or none) |
| ----- | ------------------------ |
| ErrorBoundary | `src/components/PanelErrorBoundary.tsx` (getDerivedStateFromError); used in `src/App.tsx` and `src/components/AssetView.tsx` (header, every block, the open dialog) |
| TODO/FIXME/HACK | none |
| useEffect | `src/App.tsx:104` (cancelled flag), `src/lib/useDebouncedValue.ts:7` (clearTimeout), `src/lib/useDismissable.ts:20` (removes listeners), `src/lib/useKeyboardShortcuts.ts:22,26` (latest-ref update; removes listener), `src/state/AssetViewStateProvider.tsx:29`, `src/theme/ThemeProvider.tsx:16` — every listener/timer is cleaned up |
| useQuery in components | none (all in `src/viewmodels`) |
| coverage/test exclude | none beyond the allowed list |
| CDF Raw | none → 2.6 N/A |
| instances.* | `ActivityService.ts:42` list (sorted, limit 1,000), `:55` aggregate; `AssetService.ts:42,66` search, `:55` retrieve; `EquipmentService.ts:29` search; `FileService.ts:52,66` search; `LabelService.ts:53` retrieve (batched); `TimeSeriesService.ts:118` search |
| QueuedTaskRunner / 429 | equivalent `ThrottledRequestScheduler` in `src/lib/requestScheduler.ts` (concurrency 8, 429/502/503/504 ×3, exponential backoff with full jitter, `Retry-After`) used by every service |
| any / as unknown as | none |
| vi.mock | `src/components/preview/LazyPdfDocument.test.tsx:8`, `src/components/preview/PdfDocument.test.tsx:11` — both commented (pdf.js) |
| lint / tsc | `npm run lint` exit 0 (now including jsx-a11y recommended); `npx tsc --noEmit` exit 0 |
| aura/no-overriding-styles | 0 warnings |
| new CogniteClient | none in production |
| Service classes | 6, each `implements` an interface |
| hooks importing deps | no `src/hooks`; view models use `useServices()` / `useHostActions()` contexts; `useKeyboardShortcuts` takes its `Document` as a parameter |
| console.* | none |
| routes | none |
| unused files | none |
| commented-out code | none (3 blocks of ≥3 comment lines are explanations: `App.tsx:4`, `TrendChart.tsx:14`, `PdfDocument.test.tsx:8`) |
| eslint-disable / ts-ignore / inline style / hex | none |
| components > 150 lines | none (largest: `ActivityTimelinePanel.tsx` 150, `App.tsx` 137, `TrendChart.tsx` 130) |
| naming | PascalCase components, `use*` hooks, `*Service` services; lowercase `.tsx` only `main.tsx` and `__mocks__/providers.tsx` |

## Round 3 items, re-checked

| Round 3 | Status |
| ------- | ------ |
| N1 Walk the new UI in Fusion | **Open** — builder walked the round-2 design tasks smoothly; the round-4 additions (shortcuts, dismissable search, chunk split) still need a browser pass. Carried as N1. |
| N2 Upgrades | **Partly fixed** — in-range updates taken (`@cognite/aura` 1.51410, `@cognite/sdk` 10.22, `recharts` 3.11.2). Majors still blocked by peers (React 19 / react-pdf 11 / app-sdk 0.11 / react-table 9), documented in `README.md`. Carried as N2. |
| N3 Large single reads | **Unchanged by design** — bounded, truncation reported, reason documented. Carried as N3. |
| N4 Custom row button | **Unchanged** — no Aura row-action primitive yet. Carried as N4. |
| N5 Marker keys | **Fixed** — `TrendMarker.id` (activity instance key) keys markers and the maintenance list; regression test `TrendChart.test.tsx` › "keeps two activities with the same name and start as separate markers". |
| N6 Same-named tests | **Fixed** — `DetailDialog.test.tsx`, `DocumentPreviewDialog.test.tsx`, `useAppTopbarViewModel.test.tsx`, `useAssetHistoryViewModel.test.tsx`, `queries.test.tsx`, plus `TrendStats`, `PanelBody`, `PanelTitle`, `hierarchyText`, `useDismissable`, `useKeyboardShortcuts` tests. Presentational view parts are tested through their panel (convention in `README.md`). |
| N7 Large components | **Fixed** — split into card/detail view files; none over 150 lines. |
| N8 UX polish | **Fixed** — count descriptions hidden while loading; search results close on Escape/outside press and reopen on focus/click; history limit 10 → 5. |

## New observations

- **Shortcuts during dialogs** — `AssetHistoryNav.tsx` registers `[`/`]` on the document regardless of an open dialog. Pressing `[` with a pop-up open moves to the previous asset (which closes the dialog); `/` tries to focus the search behind the modal. Not harmful, but surprising.
- **Accessibility tooling** — `eslint-plugin-jsx-a11y` recommended rules run with lint (0 findings); `src/a11y.test.tsx` runs axe-core (WCAG 2.1 A/AA, contrast disabled in happy-dom) on the start page, the overview and an open dialog: 0 violations. One node excluded with a comment: Aura Search's CSS-hidden clear button.
- **Bundle** — vendor chunks (`vite.config.ts` `manualChunks`); main app chunk 68 kB gzipped; no chunk-size warning.

## Must / should / nice

### Must fix

None.

### Should fix

None.

### Nice to fix

- [ ] **N1** — Walk the round-4 additions in Fusion (shortcuts `/`, `[`, `]`; search dismiss; dialogs; dark mode) and check colour contrast in both themes — `src/components/AssetHistoryNav.tsx`, `src/components/AssetSearch.tsx` — 1.1
- [ ] **N2** — Majors blocked by peers: `react`/`react-dom` 19, `react-pdf` 11, `@cognite/app-sdk` 0.11, `@tanstack/react-table` 9 — `package.json`, plan in `README.md` — 1.3
- [ ] **N3** — 1,000-item reads in one request (search reads and activities); consider a smaller first page for assets with very many links — `src/services/relatedFilter.ts:8`, `src/services/ActivityService.ts:47` — 2.3
- [ ] **N4** — Custom `RowButton`; replace if Aura adds a row-action primitive — `src/components/RowButton.tsx:9` — 3.1
- [ ] **N5** — Pause page shortcuts while a dialog is open — `src/components/AssetHistoryNav.tsx`, `src/components/AssetSearch.tsx`, `src/lib/useKeyboardShortcuts.ts` — 1.1
