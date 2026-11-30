# File inventory — round 3

Reviewed: working tree on branch `feat/asset-360` (HEAD `85ffc7470300821c0c62682be8b253ec2b9ebd0b` plus uncommitted changes since round 2). Every `.ts`/`.tsx` under `src/` except tests, `node_modules`, `dist`.

Config files read: `vitest.config.ts` (coverage include `src/**/*.{ts,tsx}`, excludes tests, `*.d.ts`, `src/main.tsx` only; thresholds 80/80/80/75), `vitest.setup.ts` (jest-dom, `asyncUtilTimeout` 3 s), `vite.config.ts`, `eslint.config.mjs`.

Columns: **Tests** ✓ = a same-named `*.test.ts(x)` exists; ✗ = none (see Notes for indirect coverage).

| File | Structure | Quality | Patterns | Tests | Notes |
| ---- | --------- | ------- | -------- | ----- | ----- |
| `src/App.tsx` | ✓ | ✓ | ✓ | ✓ | — |
| `src/components/AppTopbar.tsx` | ✓ | ✓ | ✓ | ✓ | — |
| `src/components/AssetExplorer.tsx` | ✓ | ✓ | ✓ | ✗ | Page layout; covered by App.test.tsx. |
| `src/components/AssetHeader.tsx` | ✓ | ✓ | ✓ | ✓ | — |
| `src/components/AssetHistoryNav.tsx` | ✓ | ✓ | ✓ | ✓ | — |
| `src/components/AssetSearch.tsx` | ✓ | ✓ | ✓ | ✓ | Results dropdown has no Escape/outside-click close (N8). |
| `src/components/AssetView.tsx` | ✓ | ✓ | ✓ | ✓ | — |
| `src/components/DetailDialog.tsx` | ✓ | ✓ | ✓ | ✗ | Aura Dialog wrapper; tested through AssetView/FilesPanel tests only (N6). |
| `src/components/DocumentPreviewDialog.tsx` | ✓ | ✓ | ✓ | ✗ | Preview dialog; tested through FilesPanel tests only (N6). |
| `src/components/KpiStrip.tsx` | ✓ | ✓ | ✓ | ✓ | — |
| `src/components/LimitNote.tsx` | ✓ | ✓ | ✓ | ✗ | Trivial markup; covered by panel tests. |
| `src/components/Panel.tsx` | ✓ | Large (>150) | ✓ | ✓ | 166 lines; shared shell: loading/error/empty, bare variant, width constraint for long content. |
| `src/components/PanelErrorBoundary.tsx` | ✓ | ✓ | ✓ | ✓ | — |
| `src/components/RowButton.tsx` | ✓ | ✓ | ✓ | ✗ | Custom row button (Aura Button has a fixed height) (N4). |
| `src/components/motion.ts` | ✓ | ✓ | ✓ | ✓ | — |
| `src/components/panels/ActivitiesPanel.tsx` | ✓ | Large (>150) | ✓ | ✓ | 192 lines; card list + paginated DataGrid table; no fetching (N7). |
| `src/components/panels/ActivityTimelinePanel.tsx` | ✓ | ✓ | ✓ | ✓ | — |
| `src/components/panels/EquipmentPanel.tsx` | ✓ | ✓ | ✓ | ✓ | — |
| `src/components/panels/FilesPanel.tsx` | ✓ | ✓ | ✓ | ✓ | — |
| `src/components/panels/HierarchyPanel.tsx` | ✓ | Large (>150) | ✓ | ✓ | 170 lines; card + tree detail; description reads "0 levels above" while loading (N8). |
| `src/components/panels/Sparkline.tsx` | ✓ | ✓ | ✓ | ✗ | Presentational; covered by TimeSeriesPanel tests. |
| `src/components/panels/TimeSeriesPanel.tsx` | ✓ | Large (>150) | ✓ | ✓ | 197 lines; card + detail variants as named sub-components, no fetching (view model). Nice: split variants into files (N7). |
| `src/components/panels/TrendChart.tsx` | ✓ | Large (>150) | ✓ | ✓ | 195 lines; presentational. Marker React key is `timestamp-label`, can collide (N5). |
| `src/components/panels/limits.ts` | ✓ | ✓ | ✓ | ✗ | Constants. |
| `src/components/panels/trendSummary.ts` | ✓ | ✓ | ✓ | ✗ | Tested in TrendChart.test.tsx. |
| `src/components/preview/DocumentPreview.tsx` | ✓ | ✓ | ✓ | ✓ | — |
| `src/components/preview/LazyPdfDocument.tsx` | ✓ | ✓ | ✓ | ✓ | — |
| `src/components/preview/PdfDocument.tsx` | ✓ | ✓ | ✓ | ✓ | — |
| `src/components/preview/pdfRenderer.ts` | ✓ | ✓ | ✓ | ✓ | — |
| `src/components/surface.ts` | ✓ | ✓ | ✓ | ✗ | Class-name constants (Aura tokens). |
| `src/domain/activity.ts` | ✓ | ✓ | ✓ | ✓ | — |
| `src/domain/fileKind.ts` | ✓ | ✓ | ✓ | ✓ | — |
| `src/domain/freshness.ts` | ✓ | ✓ | ✓ | ✓ | — |
| `src/domain/instance.ts` | ✓ | ✓ | ✓ | ✓ | — |
| `src/domain/models.ts` | ✓ | ✓ | ✓ | ✗ | Types only. |
| `src/domain/parse.ts` | ✓ | ✓ | ✓ | ✓ | — |
| `src/domain/timeRange.ts` | ✓ | ✓ | ✓ | ✓ | — |
| `src/domain/trend.ts` | ✓ | ✓ | ✓ | ✓ | — |
| `src/host/hostActions.ts` | ✓ | ✓ | ✓ | ✓ | — |
| `src/lib/base64.ts` | ✓ | ✓ | ✓ | ✓ | — |
| `src/lib/chartFormat.ts` | ✓ | ✓ | ✓ | ✓ | — |
| `src/lib/format.ts` | ✓ | ✓ | ✓ | ✓ | — |
| `src/lib/requestScheduler.ts` | ✓ | ✓ | ✓ | ✓ | — |
| `src/lib/useDebouncedValue.ts` | ✓ | ✓ | ✓ | ✓ | — |
| `src/lib/useElementWidth.ts` | ✓ | ✓ | ✓ | ✓ | — |
| `src/lib/utils.ts` | ✓ | ✓ | ✓ | ✗ | `cn` helper; trivial. |
| `src/main.tsx` | ✓ | ✓ | ✓ | ✗ | Bootstrap (allowed coverage exclude). |
| `src/services/ActivityService.ts` | ✓ | ✓ | ✓ | ✓ | /list 1,000 newest + /aggregate count; reason documented (N3). |
| `src/services/AssetService.ts` | ✓ | ✓ | ✓ | ✓ | — |
| `src/services/EquipmentService.ts` | ✓ | ✓ | ✓ | ✓ | — |
| `src/services/FileService.ts` | ✓ | ✓ | ✓ | ✓ | — |
| `src/services/LabelService.ts` | ✓ | ✓ | ✓ | ✓ | — |
| `src/services/ServicesContext.ts` | ✓ | ✓ | ✓ | ✓ | — |
| `src/services/TimeSeriesService.ts` | ✓ | ✓ | ✓ | ✓ | — |
| `src/services/relatedFilter.ts` | ✓ | ✓ | ✓ | ✓ | — |
| `src/state/AssetViewStateProvider.tsx` | ✓ | ✓ | ✓ | ✓ | — |
| `src/state/viewState.ts` | ✓ | ✓ | ✓ | ✓ | Host-synced state incl. dialog and back/forward history (10 each way) (N8 URL length). |
| `src/state/viewStateContext.ts` | ✓ | ✓ | ✓ | ✗ | Context + hook; covered by provider tests. |
| `src/theme/ThemeProvider.tsx` | ✓ | ✓ | ✓ | ✓ | — |
| `src/theme/theme.ts` | ✓ | ✓ | ✓ | ✗ | Theme context + browser environment; tested via ThemeProvider.test.tsx. |
| `src/viewmodels/panelStatus.ts` | ✓ | ✓ | ✓ | ✓ | — |
| `src/viewmodels/queries.ts` | ✓ | ✓ | ✓ | ✗ | Shared TanStack queries (one key per read); exercised by every view-model test, no own file (N6). |
| `src/viewmodels/settings.ts` | ✓ | ✓ | ✓ | ✗ | Settings context; trivial. |
| `src/viewmodels/useActivitiesPanelViewModel.ts` | ✓ | ✓ | ✓ | ✓ | — |
| `src/viewmodels/useActivityTimelineViewModel.ts` | ✓ | ✓ | ✓ | ✓ | — |
| `src/viewmodels/useAppTopbarViewModel.ts` | ✓ | ✓ | ✓ | ✗ | Tested through AppTopbar.test.tsx only (N6). |
| `src/viewmodels/useAssetHistoryViewModel.ts` | ✓ | ✓ | ✓ | ✗ | Tested through AssetHistoryNav.test.tsx only (N6). |
| `src/viewmodels/useAssetKpisViewModel.ts` | ✓ | ✓ | ✓ | ✓ | — |
| `src/viewmodels/useAssetOverviewViewModel.ts` | ✓ | ✓ | ✓ | ✓ | — |
| `src/viewmodels/useAssetSearchViewModel.ts` | ✓ | ✓ | ✓ | ✓ | — |
| `src/viewmodels/useEquipmentPanelViewModel.ts` | ✓ | ✓ | ✓ | ✓ | — |
| `src/viewmodels/useFilePreviewViewModel.ts` | ✓ | ✓ | ✓ | ✓ | — |
| `src/viewmodels/useFilesPanelViewModel.ts` | ✓ | ✓ | ✓ | ✓ | — |
| `src/viewmodels/useHierarchyViewModel.ts` | ✓ | ✓ | ✓ | ✓ | — |
| `src/viewmodels/useTimeSeriesPanelViewModel.ts` | ✓ | ✓ | ✓ | ✓ | — |

All non-trivial production files above were read. No `src/pages`, `src/views`, `src/hooks` or `src/contexts` folders: view models live in `src/viewmodels`, contexts next to their providers (documented in `README.md`).
