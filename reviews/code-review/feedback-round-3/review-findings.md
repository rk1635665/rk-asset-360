# Findings: My Asset 360 — round 3

Reviewed: working tree on `feat/asset-360`, HEAD `85ffc7470300821c0c62682be8b253ec2b9ebd0b` plus the uncommitted redesign since round 2 (Topbar, asset header, key figures, dialogs, DataGrid activities table, timeline, history navigation, theme). Checks pulled fresh from `cognitedata/builder-skills` (`flows-review-checks`, `code-quality`) with `npx @cognite/cli@latest apps skills pull`.

## Config inspected

- Coverage config file(s): `vitest.config.ts` (`coverage.include: ['src/**/*.{ts,tsx}']`, `coverage.exclude: ['**/*.test.{ts,tsx}', '**/*.spec.{ts,tsx}', '**/*.d.ts', 'src/main.tsx']`, thresholds lines/statements/functions 80, branches 75).
- Production paths excluded from coverage: **none** (only the allowed excludes).
- Tests excluded from the test run: **none** (`test.exclude` adds only `.claude/**` and `.agents/**`, which hold no app tests).

## Searches

| Check | Hits (file:line or none) |
| ----- | ------------------------ |
| ErrorBoundary | `src/components/PanelErrorBoundary.tsx:25` (getDerivedStateFromError); used at `src/App.tsx` (app level), `src/components/AssetView.tsx` (header, every block, the open dialog) |
| TODO/FIXME/HACK | none |
| useEffect | `src/App.tsx:104` (connect, cancelled flag on cleanup), `src/lib/useDebouncedValue.ts:7` (clearTimeout cleanup), `src/state/AssetViewStateProvider.tsx:29` (sync; no timer), `src/theme/ThemeProvider.tsx:16` (applies class; no timer) — no leaks |
| useQuery/isLoading/isError in components | none in components; all queries in `src/viewmodels/*` and `src/viewmodels/queries.ts` |
| coverage/test exclude | none beyond the allowed list |
| CDF Raw | none → 2.6 N/A |
| instances.list/query/search/aggregate/retrieve | `ActivityService.ts:42` (list, sorted, limit 1,000), `ActivityService.ts:55` (aggregate count), `AssetService.ts:42,66` (search), `AssetService.ts:55` (retrieve), `EquipmentService.ts:29` (search), `FileService.ts:52,66` (search), `LabelService.ts:53` (retrieve, batched), `TimeSeriesService.ts:110` (search) |
| QueuedTaskRunner / 429 | no `QueuedTaskRunner`; equivalent `ThrottledRequestScheduler` in `src/lib/requestScheduler.ts:62` (concurrency 8, retries 429/502/503/504 ×3, exponential backoff with full jitter, `Retry-After`, capped waits) used by every service |
| any / as unknown as | none |
| vi.mock | `src/components/preview/LazyPdfDocument.test.tsx:8`, `src/components/preview/PdfDocument.test.tsx:11` — both with a comment (pdf.js needs canvas/worker) |
| lint / tsc | `npm run lint` exit 0, no problems; `npx tsc --noEmit` exit 0 |
| aura/no-overriding-styles | 0 warnings |
| new CogniteClient | only `src/App.test.tsx:188,195` (test deps); none in production |
| Service classes | 6, each `implements` an interface (`DmsActivityService`, `DmsAssetService`, `DmsEquipmentService`, `DmsFileService`, `DmsLabelService`, `CdfTimeSeriesService`) |
| hooks importing deps directly | none (no `src/hooks`); view models get services via `useServices()` context and host actions via `useHostActions()` |
| console.* | none |
| routes | none (single view; state in host URL) |
| unused files | none |
| eslint-disable / ts-ignore / inline style / hex colours | none |
| components > 150 lines | `TimeSeriesPanel.tsx` 197, `TrendChart.tsx` 195, `ActivitiesPanel.tsx` 192, `HierarchyPanel.tsx` 170, `Panel.tsx` 166 — read: none fetches data; each splits into named sub-components (card vs detail variant) |
| naming | `.tsx` components PascalCase; hooks `use*`; services `*Service`; lowercase `.tsx` are tests and `main.tsx` only |

## Code read — notable observations

- **Marker keys** — `src/components/panels/TrendChart.tsx` keys maintenance `ReferenceLine`s and the maintenance list by `` `${marker.timestamp}-${marker.label}` ``. Two activities with the same name and start (paired order/operation records exist in the sandbox data) would produce duplicate React keys: a console warning and a possible missing marker. `TrendMarker` has no stable id.
- **Loading descriptions** — `HierarchyPanel.tsx` and `TimeSeriesPanel.tsx` build the card description from view-model counts, so it briefly reads "0 levels above · 0 child assets" / "0 linked series" while loading.
- **Search dropdown** — `AssetSearch.tsx` floats results over the page; it closes when the query is cleared or an asset is picked, but not on Escape or a click outside.
- **History in the URL** — `viewState.ts` keeps up to 10 back and 10 forward refs in the host-synced state; worst case adds ~2 KB to the shared URL.
- **Activities read** — `ActivityService.listForAsset` now reads the newest 1,000 in one `/list` request (was 25 per page) so the table can offer page numbers and full status counts; truncation is reported and the exact total comes from `/aggregate`. Bounded and documented.
- **Tests per module** — `DetailDialog.tsx`, `DocumentPreviewDialog.tsx`, `useAppTopbarViewModel.ts`, `useAssetHistoryViewModel.ts` and `queries.ts` have no same-named test file; their behaviour is covered by `AssetView.test.tsx`, `FilesPanel.test.tsx`, `AppTopbar.test.tsx`, `AssetHistoryNav.test.tsx` and every view-model test. `CLAUDE.md` asks for one test file per module with logic.
- **Browser-only behaviour** — dialogs (Base UI), the virtualised DataGrid and recharts draw nothing real in happy-dom; tests stub element sizes for the grid. Needs a walk in Fusion.

## Round 2 items, re-checked

| Round 2 | Status |
| ------- | ------ |
| N1 Verify charts and PDF viewer in Fusion | Charts confirmed in the design-review walkthrough; PDF preview seen working by the builder in this session (now in a dialog). New UI (dialogs, DataGrid, dark mode) needs the same walk → carried as N1. |
| N2 Planned upgrades blocked by peers | Still open; `@tanstack/react-table` 9 added to the list (Aura peer `^8.7.4`). |
| N3 Smaller first page for search reads | Still open; activities now also read 1,000 in one request (by design). |
| N4 Custom row button | Still open. |

## Must / should / nice

### Must fix

None.

### Should fix

None.

### Nice to fix

- [ ] **N1** — Walk the new UI in Fusion: every dialog (open/close/Esc, restore from link), DataGrid pagination and row expand, dark mode, back/forward, PDF/image preview dialog — `src/components/DetailDialog.tsx`, `src/components/panels/ActivitiesPanel.tsx` — 1.1
- [ ] **N2** — Upgrades blocked by peers: `react`/`react-dom` 19, `react-pdf` 11, `@cognite/app-sdk` 0.11, `@tanstack/react-table` 9; in-range updates available for `@cognite/aura` 1.51410, `@cognite/sdk` 10.22, `recharts` 3.11.2 — `package.json` — 1.3
- [ ] **N3** — Search reads use 1,000 as one page; activities read 1,000 at once. Fine for the sandbox; consider a smaller first page for assets with very many links — `src/services/relatedFilter.ts:8`, `src/services/ActivityService.ts:47` — 2.3
- [ ] **N4** — Custom `RowButton` (Aura `Button` has a fixed height) — `src/components/RowButton.tsx:9` — 3.1
- [ ] **N5** — Possible duplicate React keys for maintenance markers; key by the activity's instance ID — `src/components/panels/TrendChart.tsx` (marker `ReferenceLine` and list keys), `src/viewmodels/useTimeSeriesPanelViewModel.ts` (`TrendMarker`) — 1.1
- [ ] **N6** — Add same-named tests for `DetailDialog`, `DocumentPreviewDialog`, `useAppTopbarViewModel`, `useAssetHistoryViewModel`, `queries` (covered indirectly today) — 1.4
- [ ] **N7** — Five component files over 150 lines; move the card and detail variants into their own files — `TimeSeriesPanel.tsx`, `TrendChart.tsx`, `ActivitiesPanel.tsx`, `HierarchyPanel.tsx`, `Panel.tsx` — 1.5
- [ ] **N8** — Small UX polish: hide count-based descriptions while loading (`HierarchyPanel.tsx`, `TimeSeriesPanel.tsx`); close the search dropdown on Escape/outside click (`AssetSearch.tsx`); consider fewer history steps in the URL (`viewState.ts` `HISTORY_LIMIT`) — 1.1
