# Findings: My Asset 360

Round: feedback-round-1 · Checks: `flows-review-checks` and `code-quality`, pulled from `cognitedata/builder-skills` with `npx @cognite/cli@latest apps skills pull` at the start of this run. `code-quality` searches were run; none of its fix steps were applied.

Working directory: repo root (`package.json`, `src/`). Reviewed tree: `HEAD` `6eedc7fc1572cad2757386bc99a530ebe1508aa3` plus the uncommitted working tree (all app code is uncommitted; see S7).

## Config inspected

- Coverage config file(s): `vitest.config.ts` (`test.coverage`). No `jest.config.*`. `vite.config.ts` has no `test` block.
- Production paths excluded from coverage:
  - `src/cognite-file-viewer/**` — `vitest.config.ts:41` (vendored production code, ~1,300 lines). **Not an allowed exclude.**
  - `src/__mocks__/**` — `vitest.config.ts:38` (test support). **Not on the allowed list.**
  - Allowed: `**/*.test.{ts,tsx}`, `src/main.tsx`, `**/*.d.ts`, config files.
- Tests excluded from the test run: none under `src/` (`test.exclude` adds only `.claude/**`, `.agents/**`).
- Printed coverage with the repo config: 96.94% lines. **Invalid** because of the excludes above.
- Full-scope coverage (allowed excludes only, run from a throwaway config in `node_modules/.cache/flows-review/`): **50.62% lines**, 52.2% statements, 52.94% branches, 70.27% functions. Every file in `src/cognite-file-viewer/` is at 0%.

## Searches

| Check | Hits (file:line or none) |
| ----- | ------------------------ |
| ErrorBoundary | none |
| TODO / FIXME / HACK | none |
| `useEffect` | `src/lib/useDebouncedValue.ts:7` (timer, cleared in cleanup) · `src/state/AssetViewStateProvider.tsx:29` (sync to host, no timers/listeners) · `src/App.tsx:79` (async connect, guarded by `cancelled` flag) · vendored: `src/cognite-file-viewer/CogniteFileViewer.tsx:49,187,285,311`, `useDocumentAnnotations.ts:226`, `useFileResolver.ts:46`, `useViewport.ts:209,230` |
| `useQuery` / loading / error in `.tsx` | Fetch state lives in view models; every panel renders loading/error/empty via `src/components/Panel.tsx`. Hits: `src/components/panels/ActivitiesPanel.tsx:54-55` (load-more state); vendored `CogniteFileViewer.tsx:433,441` |
| coverage / test exclude | `vitest.config.ts:38` (`src/__mocks__/**`), `vitest.config.ts:41` (`src/cognite-file-viewer/**`) |
| CDF Raw | none → 2.6 N/A |
| `instances.list/query/search/retrieve` | `src/services/AssetService.ts:36` (search), `:47` (retrieve), `:56` (list children) · `src/services/TimeSeriesService.ts:98` (list) · `src/services/ActivityService.ts:30` (list + sort + cursor) · `src/services/EquipmentService.ts:23` (list) · `src/services/FileService.ts:25` (list) · `src/services/LabelService.ts:48` (retrieve) · vendored `src/cognite-file-viewer/useDocumentAnnotations.ts:95` (query) |
| QueuedTaskRunner / cdfTaskRunner | none |
| 429 / Retry-After / backoff | none in production (one test fixture: `src/services/AssetService.test.ts:103`) |
| `any` / `as any` / `as unknown as` | none |
| `vi.mock` | none (hits are `vi.mocked(...)` type helpers: `src/App.test.tsx:62`, `src/components/panels/panels.test.tsx:67,71,104`, `src/state/AssetViewStateProvider.test.tsx:87`) |
| lint / tsc | `npm run lint`: 0 errors, 0 warnings **with `src/cognite-file-viewer` ignored** (`eslint.config.mjs:40`). With `--no-ignore`: 31 errors, 1 warning in `src/cognite-file-viewer/` (import/order ×12, react-hooks/refs ×9, import/first ×6, react-refresh/only-export-components ×2, react-hooks/set-state-in-effect ×2, react-hooks/exhaustive-deps ×1). `tsc --noEmit`: 0 errors |
| `new CogniteClient` | tests only: `src/App.test.tsx:168,175` |
| DI / context | `src/services/ServicesContext.ts:44` (services), `src/state/viewStateContext.ts:18` (host-synced state), `src/viewmodels/settings.ts:18` (settings), `src/components/filePreview.ts:11` (viewer render fn). No `src/hooks/` or `src/contexts/` folders |
| Service classes | `DmsActivityService` (`ActivityService.ts:19`), `DmsAssetService` (`AssetService.ts:26`), `DmsEquipmentService` (`EquipmentService.ts:15`), `DmsFileService` (`FileService.ts:17`), `DmsLabelService` (`LabelService.ts:21`), `CdfTimeSeriesService` (`TimeSeriesService.ts:86`) — all `implements` an interface |
| ViewModel | `src/viewmodels/use*ViewModel.ts` ×7 (search, overview, hierarchy, time series, activities, equipment, files). No `src/pages/` / `src/views/` |
| unused files | none |
| console.* | none |
| routes | none (single-view app; state in host URL) |
| components > 150 lines | production: none in app code; vendored `src/cognite-file-viewer/CogniteFileViewer.tsx` (479), `DocumentAnnotationOverlay.tsx` (229). Tests: `src/components/panels/panels.test.tsx` (260), `src/App.test.tsx` (177) |
| flag-bag types (code-quality 2b) | none in app code (vendored `types.ts:181` is a false positive) |
| `*Summary` / `*DTO` types (2c) | `src/domain/models.ts:3` `AssetSummary`, `src/domain/trend.ts:3` `TrendSummary` — app domain types parsed from DMS, not restating an SDK type |
| same-type positional params (2d) | `src/lib/format.ts:13` `formatDateRange(start, end)` · vendored `useDocumentAnnotations.ts:33` · test helpers in `src/__mocks__/` |
| duplicate date formatting (Step 4) | `src/lib/format.ts:9` only (centralized); `TrendChart.tsx` has its own short-date `Intl.DateTimeFormat` |
| long `className` (Step 4) | `src/App.tsx:25,26,34`, `src/components/AssetExplorer.tsx:14,15`, `src/components/AssetSearch.tsx:33`, `src/components/CdfFilePreview.tsx:14`, `src/components/panels/FilesPanel.tsx:55` — layout utilities, minor repetition in `App.tsx` fallbacks |
| commented-out code (Step 8) | none in app code (`src/App.tsx:3` is an explanatory comment). Vendored files have doc-comment blocks only |
| naming (Step 7) | Files are `PascalCase` components / `camelCase` modules (`AssetSearch.tsx`, `useAssetSearchViewModel.ts`), not `kebab-case`. Matches this repo's `CLAUDE.md` examples (`*Service.ts`, `use*ViewModel.ts`) |
| file structure (Step 9) | `src/{components,domain,lib,services,state,viewmodels}` instead of `hooks/utils/contexts/pages/types`; no barrel `index.ts` per component folder |

## Other observations from reading the code

- `src/services/TimeSeriesService.ts:116` — `getTrends` calls `getLatest` for the charted series, while `src/viewmodels/useTimeSeriesPanelViewModel.ts:59` already queries `getLatest` for all series: a duplicate `datapoints/latest` request per load.
- `src/services/TimeSeriesService.ts:97`, `src/services/EquipmentService.ts:22`, `src/services/FileService.ts:24` — fixed `limit: 100`, no cursor and no "more" indicator, so an asset with more than 100 linked series/equipment/files is silently truncated. (Children show `100+` via `nextCursor`.)
- `src/viewmodels/useActivitiesPanelViewModel.ts:44` / `src/components/panels/ActivitiesPanel.tsx:44` — "Open" = no `endTime`. In the sandbox, many 2020 activities have no `endTime`, so they show as Open (also noted in SPEC.md › Clarifications).
- `src/App.tsx:81` and `src/App.tsx:96` — the app calls `connectToHostApp()` itself and `CogniteSdkProvider` calls it again through `deps`: two host handshakes (scaffold pattern).
- `src/main.tsx:15` — TanStack Query `retry: 1` with the default exponential `retryDelay` (no jitter, no `Retry-After`).
- `src/services/LabelService.ts:46`, `src/services/TimeSeriesService.ts` — `Promise.all` over batches, uncapped (small in practice: ≤ 6 charted series, ≤ 1,000 refs per batch).
- `src/components/panels/OverviewPanel.tsx:36` `max-w-[37.5rem]`, `src/components/panels/FilesPanel.tsx:55` `h-[37.5rem]` — arbitrary values instead of Aura spacing tokens.

## Must / should / nice

### Must fix

- [ ] **M1** Coverage config hides production code; honest line coverage is 50.62% — `vitest.config.ts:38`, `vitest.config.ts:41` — 1.4
- [ ] **M2** ESLint ignores production code with 31 lint errors — `eslint.config.mjs:40`, `src/cognite-file-viewer/**` — 1.5
- [ ] **M3** High-severity CVE in `happy-dom` (≤ 21.0.3) and `react-pdf` two majors behind with no documented plan — `package.json:58`, `package.json:34` — 1.3

### Should fix

- [ ] **S1** No ErrorBoundary; a render-time exception in any panel unmounts the whole app — `src/App.tsx:96` — 1.1
- [ ] **S2** Silent truncation at 100 linked time series / equipment / files — `src/services/TimeSeriesService.ts:97`, `src/services/EquipmentService.ts:22`, `src/services/FileService.ts:24` — 1.1, 2.3
- [ ] **S3** Historical activities without `endTime` shown as "Open" — `src/viewmodels/useActivitiesPanelViewModel.ts:44`, `src/components/panels/ActivitiesPanel.tsx:44` — 1.1
- [ ] **S4** `instances.list` as the default read path; DMS docs recommend `/search` for `containsAny` over list relations and a cursorable index or `query` for sorted paging — `src/services/ActivityService.ts:30`, `src/services/TimeSeriesService.ts:98`, `src/services/FileService.ts:25`, `src/services/EquipmentService.ts:23`, `src/services/AssetService.ts:56` — 2.1
- [ ] **S5** No concurrency cap and no 429 / `Retry-After` handling; only TanStack `retry: 1` without jitter — `src/main.tsx:15`, `src/services/LabelService.ts:46` — 2.5
- [ ] **S6** Moderate CVEs in `vitest` / `@vitest/*` 4.1.10 (patched in 4.1.12); `@cognite/app-sdk` 0.9.0 vs 0.11.x (pre-1.0 minor) — `package.json:64`, `package.json:26` — 1.3
- [ ] **S7** Review is not pinned to a commit: `HEAD` is the scaffold commit and all app code is uncommitted — repo — process

### Nice to fix

- [ ] **N1** Duplicate `datapoints/latest` request per time series panel load — `src/services/TimeSeriesService.ts:116`, `src/viewmodels/useTimeSeriesPanelViewModel.ts:59` — 2.4
- [ ] **N2** Test files don't mirror modules (six panels in `panels.test.tsx`, three services in `relatedServices.test.ts`); `TrendChart.tsx` 60% lines, `CdfFilePreview.tsx` 25% — `src/components/panels/`, `src/components/CdfFilePreview.tsx` — 1.4
- [ ] **N3** Arbitrary Tailwind values instead of Aura tokens; custom `RowButton` — `src/components/panels/OverviewPanel.tsx:36`, `src/components/panels/FilesPanel.tsx:55`, `src/components/RowButton.tsx` — 3.1
- [ ] **N4** File naming and folder layout differ from `code-quality` (kebab-case, `hooks/utils/contexts`, barrel `index.ts`); this repo's `CLAUDE.md` uses `PascalCase`/`use*` names — reconcile and document — `src/**` — 1.5
- [ ] **N5** Two `connectToHostApp()` handshakes per load — `src/App.tsx:81`, `src/App.tsx:96` — 1.6
- [ ] **N6** `formatDateRange(start, end)` takes two same-typed positional strings — `src/lib/format.ts:13` — 1.5
- [ ] **N7** Low CVEs via `@cognite/aura` (katex, mermaid, remark/rehype-math); `react`/`react-dom` one major behind — `package.json` — 1.3
