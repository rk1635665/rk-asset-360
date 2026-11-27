# Findings: My Asset 360

Round: feedback-round-2 · Commit `dc313be4fd92ce9c0120fc3920fdad0e9cc76bbf` (branch `feat/asset-360`, clean working tree apart from this `reviews/` folder) · Checks: `flows-review-checks` and `code-quality`, pulled again from `cognitedata/builder-skills` with `npx @cognite/cli@latest apps skills pull` at the start of this run. `code-quality` searches were run; none of its fix steps were applied by the review.

Working directory: repo root (`package.json`, `src/`).

## Config inspected

- Coverage config file(s): `vitest.config.ts` (`test.coverage`). No `jest.config.*`. `vite.config.ts` has no `test` block.
- Production paths excluded from coverage: **none**. `vitest.config.ts:28-30` measures `src/**/*.{ts,tsx}` and excludes only `**/*.test.{ts,tsx}`, `**/*.spec.{ts,tsx}`, `**/*.d.ts`, `src/main.tsx`, all of which are allowed.
- Tests excluded from the test run: none under `src/` (`test.exclude` adds only `.claude/**`, `.agents/**`).
- Full-scope coverage: **98.95% lines**, 98.5% statements, 96.2% branches, 97.87% functions. Thresholds of 80/80/80/75 are enforced.

## Searches

| Check | Hits (file:line or none) |
| ----- | ------------------------ |
| ErrorBoundary | `src/components/PanelErrorBoundary.tsx:22` (`getDerivedStateFromError`), used at `src/App.tsx:61` (app level) and `src/components/AssetView.tsx:53,56,77` (one per panel) |
| TODO / FIXME / HACK | none |
| `useEffect` | `src/lib/useDebouncedValue.ts:7` (timer, cleared in cleanup) · `src/state/AssetViewStateProvider.tsx:29` (sync to host; no timers/listeners) · `src/App.tsx:93` (async connect guarded by `cancelled`) |
| `useQuery` / loading / error in `.tsx` | Fetch state lives in view models; panels render loading/error/empty through `src/components/Panel.tsx`; `src/components/panels/ActivitiesPanel.tsx:63-64` (load-more state) |
| coverage / test exclude | none beyond the allowed list |
| CDF Raw | none → 2.6 N/A |
| `instances.list/query/search/retrieve` | search: `src/services/AssetService.ts:42` (text), `:66` (children, `equals parent`), `src/services/TimeSeriesService.ts:110`, `src/services/EquipmentService.ts:29`, `src/services/FileService.ts:44` · retrieve: `src/services/AssetService.ts:55`, `src/services/LabelService.ts:53` · list: `src/services/ActivityService.ts:42` (sorted, cursor-paged; reason documented at `:21`) |
| QueuedTaskRunner / cdfTaskRunner | none by that name; equivalent `ThrottledRequestScheduler` in `src/lib/requestScheduler.ts` (concurrency cap `:27`, bounded retries `:28`), shared by every service via `src/services/ServicesContext.ts` |
| 429 / Retry-After / backoff | `src/lib/requestScheduler.ts:36` (retryable 429/502/503/504), `:48-62` (Retry-After), full-jitter backoff; tested in `src/lib/requestScheduler.test.ts` |
| `any` / `as any` / `as unknown as` | none |
| `vi.mock` | `src/components/preview/PdfDocument.test.tsx:11`, `src/components/preview/LazyPdfDocument.test.tsx:8`, each with a justification comment (pdf.js needs canvas + worker). Other hits are `vi.mocked(...)` type helpers |
| lint / tsc | `npm run lint`: 0 errors, 0 warnings, nothing ignored under `src/` · `tsc --noEmit`: 0 errors |
| `new CogniteClient` | tests only: `src/App.test.tsx:179,186` |
| DI / context | `ServicesContext` (`src/services/ServicesContext.ts:58`), `HostActionsContext` (`src/host/hostActions.ts:20`), `PdfRendererContext` (`src/components/preview/pdfRenderer.ts:9`), `AssetViewStateContext` (`src/state/viewStateContext.ts:18`), `ViewModelSettingsContext` incl. injected clock (`src/viewmodels/settings.ts:21`) |
| Service classes | all six `implements` an interface (`ActivityService.ts:28`, `AssetService.ts:29`, `EquipmentService.ts:18`, `FileService.ts:29`, `LabelService.ts:22`, `TimeSeriesService.ts:90`) |
| ViewModel | `src/viewmodels/use*ViewModel.ts` ×8 (adds `useFilePreviewViewModel`) |
| unused files | none |
| console.* | none |
| routes | none (single view; state in host URL) |
| components > 150 lines | none (largest production `.tsx`: `src/App.tsx` 120, `src/components/panels/TimeSeriesPanel.tsx` 102) |
| flag-bag types | none |
| `*Summary` types | `src/domain/models.ts:3`, `src/domain/trend.ts:3`: app domain types, not restating SDK types |
| same-type positional params | none in production (`formatDateRange` now takes `{ start, end }`, `src/lib/format.ts:23`) |
| duplicate date formatting | centralized in `src/lib/format.ts` and `src/lib/chartFormat.ts` |
| commented-out code | none (`src/App.tsx:4` is an explanatory comment) |
| naming / structure | `PascalCase` components and `use*`/`*Service` modules, no barrels: documented as the repo convention in `README.md` › Conventions (follows `CLAUDE.md`) |
| production files without a same-name test | `src/components/AssetExplorer.tsx` (covered by `App.test.tsx`), `src/components/LimitNote.tsx` and `src/components/RowButton.tsx` (trivial markup), `src/domain/models.ts` (types), `src/lib/utils.ts` (scaffold `cn()`), `src/state/viewStateContext.ts`, `src/viewmodels/settings.ts` (covered indirectly) |

## Round 1 items, re-checked

| Round 1 | Status | Evidence |
| ------- | ------ | -------- |
| M1 coverage excludes hid code (50.62%) | Fixed | Vendored viewer removed; `vitest.config.ts:30` excludes only allowed paths; 98.95% lines |
| M2 lint ignored production code (31 errors) | Fixed | `eslint.config.mjs` no longer ignores anything under `src/`; lint clean |
| M3 high CVE (`happy-dom`), `react-pdf` 2 majors behind | Fixed | `happy-dom` 21.0.4; `react-pdf` 10.5.0 (1 major behind; 11 needs React 19, blocked by Aura's React 18 peer; documented in `README.md:44`); audit 0 high/moderate |
| S1 no ErrorBoundary | Fixed | `PanelErrorBoundary` per panel + app level; crash test in `src/components/AssetView.test.tsx` |
| S2 silent truncation at 100 | Fixed | Search limit 1,000 with visible `LimitNote` when reached (`src/components/LimitNote.tsx`) |
| S3 historic activities shown "Open" | Fixed | Completed / Planned / No end date (`src/viewmodels/useActivitiesPanelViewModel.ts:39`); "ongoing" wording removed |
| S4 `instances.list` default | Fixed | `search` for list relations and single relations; `list` only for sorted activity paging, with the reason documented (`src/services/ActivityService.ts:21`) |
| S5 no concurrency cap / 429 handling | Fixed | `src/lib/requestScheduler.ts`, used by every service |
| S6 moderate CVEs; app-sdk behind | Fixed / documented | `vitest` 4.1.12; `@cognite/app-sdk` 0.11 needs exactly `vite@8.2.4` (template pins `<8`), documented in `README.md:44` |
| S7 review not pinned to a commit | Fixed | Commits on `feat/asset-360`; reviewed SHA above |
| N1 duplicate `datapoints/latest` call | Fixed | `src/viewmodels/useTimeSeriesPanelViewModel.ts:72` passes latest values into `getTrends` |
| N2 tests didn't mirror modules | Fixed | One test file per panel, service and preview component |
| N3 arbitrary Tailwind values | Fixed / kept | `h-[37.5rem]` → `h-150` (`src/components/panels/FilesPanel.tsx:56`); `max-w-[37.5rem]` kept: Aura DESIGN.md prescribes it for the prose cap |
| N4 naming / structure undocumented | Fixed | `README.md` › Conventions |
| N5 two host handshakes | No change needed | `connectToHostApp` caches its promise at module level (`node_modules/@cognite/app-sdk/dist/utils/connect-to-host-app/connect-to-host-app.js`), so both calls share one handshake; documented at the `connectToHostApp` prop in `src/App.tsx` |
| N6 positional `formatDateRange(start, end)` | Fixed | `formatDateRange({ start, end })` |
| N7 low CVEs via Aura; React 1 major behind | Documented | `README.md` › Dependency notes |

## Must / should / nice

### Must fix

None.

### Should fix

None.

### Nice to fix

- [ ] **N1** Charts and the PDF viewer have only been exercised in happy-dom (recharts draws nothing at zero size; pdf.js is mocked). Walk the time series and documents panels in Fusion before the design review — `src/components/panels/TrendChart.tsx`, `src/components/preview/PdfDocument.tsx` — 1.1
- [ ] **N2** Planned upgrades blocked by peers: `react`/`react-dom` 19 and `react-pdf` 11 (Aura peer `react ^18.3.1`), `@cognite/app-sdk` 0.11 (needs `vite@8.2.4`), Aura's low-severity katex/mermaid advisories — `package.json:26,32,34`, `README.md:44` — 1.3
- [ ] **N3** Search reads use the 1,000 maximum as a single page; for assets with very many linked items, a smaller first page with "Load more" would transfer less — `src/services/relatedFilter.ts:8` — 2.3
- [ ] **N4** `RowButton` is a small custom control (Aura's `Button` has a fixed height that can't hold a two-line row); keep it styled with Aura tokens or replace it if Aura adds a row-action primitive — `src/components/RowButton.tsx:9` — 3.1
