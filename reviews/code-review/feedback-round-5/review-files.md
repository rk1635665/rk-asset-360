# File inventory — round 5

Reviewed: working tree on branch `feat/asset-360` (HEAD `85ffc7470300821c0c62682be8b253ec2b9ebd0b` plus uncommitted changes, after the round-4 Nice fixes). Every `.ts`/`.tsx` under `src/` except tests, `node_modules`, `dist` — 93 files (new: `src/components/panels/TimelineStats.tsx`).

Config files read: `vitest.config.ts` (coverage include `src/**/*.{ts,tsx}`; excludes tests, `*.d.ts`, `src/main.tsx`; thresholds 80/80/80/75), `vitest.setup.ts`, `vite.config.ts` (vendor `manualChunks`), `eslint.config.mjs` (now with `eslint-plugin-jsx-a11y` recommended rules).

Columns: **Tests** ✓ = a same-named `*.test.ts(x)` exists; ✗ = none (Notes say where it is covered).

| File | Structure | Quality | Patterns | Tests | Notes |
| ---- | --------- | ------- | -------- | ----- | ----- |
| `src/App.tsx` | ✓ | ✓ | ✓ | ✓ | — |
| `src/components/AppTopbar.tsx` | ✓ | ✓ | ✓ | ✓ | — |
| `src/components/AssetExplorer.tsx` | ✓ | ✓ | ✓ | ✗ | Page layout; covered by App.test.tsx and a11y.test.tsx. |
| `src/components/AssetHeader.tsx` | ✓ | ✓ | ✓ | ✓ | — |
| `src/components/AssetHistoryNav.tsx` | ✓ | ✓ | ✓ | ✓ | Back/Forward + `[`/`]` shortcuts; paused while a dialog is open (round-4 N5 fixed). |
| `src/components/AssetSearch.tsx` | ✓ | ✓ | ✓ | ✓ | Search with dismissable results and `/` shortcut. |
| `src/components/AssetView.tsx` | ✓ | ✓ | ✓ | ✓ | — |
| `src/components/DetailDialog.tsx` | ✓ | ✓ | ✓ | ✓ | — |
| `src/components/DocumentPreviewDialog.tsx` | ✓ | ✓ | ✓ | ✓ | — |
| `src/components/KpiStrip.tsx` | ✓ | ✓ | ✓ | ✓ | — |
| `src/components/LimitNote.tsx` | ✓ | ✓ | ✓ | ✗ | Trivial markup; covered by panel tests. |
| `src/components/Panel.tsx` | ✓ | ✓ | ✓ | ✓ | — |
| `src/components/PanelBody.tsx` | ✓ | ✓ | ✓ | ✓ | — |
| `src/components/PanelErrorBoundary.tsx` | ✓ | ✓ | ✓ | ✓ | — |
| `src/components/PanelTitle.tsx` | ✓ | ✓ | ✓ | ✓ | — |
| `src/components/RowButton.tsx` | ✓ | ✓ | ✓ | ✗ | Custom row button (Aura Button has a fixed height) (N4). |
| `src/components/motion.ts` | ✓ | ✓ | ✓ | ✓ | — |
| `src/components/panels/ActivitiesPanel.tsx` | ✓ | ✓ | ✓ | ✓ | — |
| `src/components/panels/ActivitiesTable.tsx` | ✓ | ✓ | ✓ | ✗ | Panel view part; presentational, tested through its panel test (README › Conventions). |
| `src/components/panels/ActivityStatusBadge.tsx` | ✓ | ✓ | ✓ | ✗ | Panel view part; presentational, tested through its panel test (README › Conventions). |
| `src/components/panels/ActivityTimelinePanel.tsx` | ✓ | ✓ | ✓ | ✓ | 129 lines; chart + per-year table; stats moved to `TimelineStats.tsx`. Always reads the full activity list (yearly counts). |
| `src/components/panels/TimelineStats.tsx` | ✓ | ✓ | ✓ | ✓ | Headline numbers for the timeline. |
| `src/components/panels/ChildAssetList.tsx` | ✓ | ✓ | ✓ | ✗ | Panel view part; presentational, tested through its panel test (README › Conventions). |
| `src/components/panels/EquipmentPanel.tsx` | ✓ | ✓ | ✓ | ✓ | — |
| `src/components/panels/FilesPanel.tsx` | ✓ | ✓ | ✓ | ✓ | — |
| `src/components/panels/HierarchyDetail.tsx` | ✓ | ✓ | ✓ | ✗ | Panel view part; presentational, tested through its panel test (README › Conventions). |
| `src/components/panels/HierarchyPanel.tsx` | ✓ | ✓ | ✓ | ✓ | — |
| `src/components/panels/HierarchySummary.tsx` | ✓ | ✓ | ✓ | ✗ | Panel view part; presentational, tested through its panel test (README › Conventions). |
| `src/components/panels/RecentActivities.tsx` | ✓ | ✓ | ✓ | ✗ | Panel view part; presentational, tested through its panel test (README › Conventions). |
| `src/components/panels/SeriesList.tsx` | ✓ | ✓ | ✓ | ✗ | Panel view part; presentational, tested through its panel test (README › Conventions). |
| `src/components/panels/Sparkline.tsx` | ✓ | ✓ | ✓ | ✗ | Panel view part; presentational, tested through its panel test (README › Conventions). |
| `src/components/panels/TimeSeriesPanel.tsx` | ✓ | ✓ | ✓ | ✓ | — |
| `src/components/panels/TrendChart.tsx` | ✓ | ✓ | ✓ | ✓ | — |
| `src/components/panels/TrendLegend.tsx` | ✓ | ✓ | ✓ | ✗ | Panel view part; presentational, tested through its panel test (README › Conventions). |
| `src/components/panels/TrendStats.tsx` | ✓ | ✓ | ✓ | ✓ | — |
| `src/components/panels/TrendViews.tsx` | ✓ | ✓ | ✓ | ✗ | Panel view part; presentational, tested through its panel test (README › Conventions). |
| `src/components/panels/TrendsDetail.tsx` | ✓ | ✓ | ✓ | ✗ | Panel view part; presentational, tested through its panel test (README › Conventions). |
| `src/components/panels/TrendsSummary.tsx` | ✓ | ✓ | ✓ | ✗ | Panel view part; presentational, tested through its panel test (README › Conventions). |
| `src/components/panels/hierarchyText.ts` | ✓ | ✓ | ✓ | ✓ | — |
| `src/components/panels/limits.ts` | ✓ | ✓ | ✓ | ✗ | Constants. |
| `src/components/panels/trendSummary.ts` | ✓ | ✓ | ✓ | ✗ | Tested in TrendChart.test.tsx (`describe(trendSummary.name)`). |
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
| `src/domain/parse.ts` | ✓ | Large (>150) | ✓ | ✓ | — |
| `src/domain/timeRange.ts` | ✓ | ✓ | ✓ | ✓ | — |
| `src/domain/trend.ts` | ✓ | ✓ | ✓ | ✓ | — |
| `src/host/hostActions.ts` | ✓ | ✓ | ✓ | ✓ | — |
| `src/lib/base64.ts` | ✓ | ✓ | ✓ | ✓ | — |
| `src/lib/chartFormat.ts` | ✓ | ✓ | ✓ | ✓ | — |
| `src/lib/format.ts` | ✓ | ✓ | ✓ | ✓ | — |
| `src/lib/requestScheduler.ts` | ✓ | ✓ | ✓ | ✓ | — |
| `src/lib/useDebouncedValue.ts` | ✓ | ✓ | ✓ | ✓ | — |
| `src/lib/useDismissable.ts` | ✓ | ✓ | ✓ | ✓ | Escape/outside-press listeners with cleanup; callback ref. |
| `src/lib/useElementWidth.ts` | ✓ | ✓ | ✓ | ✓ | — |
| `src/lib/useKeyboardShortcuts.ts` | ✓ | ✓ | ✓ | ✓ | Document listener with cleanup; target injectable; ignores keys while a `role="dialog"` is open. |
| `src/lib/utils.ts` | ✓ | ✓ | ✓ | ✗ | `cn` helper. |
| `src/main.tsx` | ✓ | ✓ | ✓ | ✗ | Bootstrap (allowed coverage exclude). |
| `src/services/ActivityService.ts` | ✓ | ✓ | ✓ | ✓ | /list newest-first with caller-chosen page size (100 first, 1,000 when needed) + /aggregate count. |
| `src/services/AssetService.ts` | ✓ | ✓ | ✓ | ✓ | `listChildren` takes a page size. |
| `src/services/EquipmentService.ts` | ✓ | ✓ | ✓ | ✓ | Page size parameter; truncation reported against it. |
| `src/services/FileService.ts` | ✓ | ✓ | ✓ | ✓ | Page size parameter; truncation reported against it. |
| `src/services/LabelService.ts` | ✓ | ✓ | ✓ | ✓ | — |
| `src/services/ServicesContext.ts` | ✓ | ✓ | ✓ | ✓ | — |
| `src/services/TimeSeriesService.ts` | ✓ | Large (>150) | ✓ | ✓ | Narrow `DatapointsClient` interface (single retrieve signature). |
| `src/services/relatedFilter.ts` | ✓ | ✓ | ✓ | ✓ | `SEARCH_LIMIT` 1,000 and `FIRST_PAGE_LIMIT` 100. |
| `src/state/AssetViewStateProvider.tsx` | ✓ | ✓ | ✓ | ✓ | — |
| `src/state/viewState.ts` | ✓ | ✓ | ✓ | ✓ | — |
| `src/state/viewStateContext.ts` | ✓ | ✓ | ✓ | ✗ | Context + hook; covered by AssetViewStateProvider.test.tsx. |
| `src/theme/ThemeProvider.tsx` | ✓ | ✓ | ✓ | ✓ | — |
| `src/theme/theme.ts` | ✓ | ✓ | ✓ | ✗ | Context + browser environment; covered by ThemeProvider.test.tsx and App tests. |
| `src/viewmodels/panelStatus.ts` | ✓ | ✓ | ✓ | ✓ | — |
| `src/viewmodels/queries.ts` | ✓ | ✓ | ✓ | ✓ | Two-step linked-item reads: shared first page of 100; full 1,000 only for a `full` reader whose first page was cut off (round-4 N3 fixed). |
| `src/viewmodels/settings.ts` | ✓ | ✓ | ✓ | ✗ | Settings context; trivial. |
| `src/viewmodels/useActivitiesPanelViewModel.ts` | ✓ | ✓ | ✓ | ✓ | — |
| `src/viewmodels/useActivityTimelineViewModel.ts` | ✓ | ✓ | ✓ | ✓ | — |
| `src/viewmodels/useAppTopbarViewModel.ts` | ✓ | ✓ | ✓ | ✓ | — |
| `src/viewmodels/useAssetHistoryViewModel.ts` | ✓ | ✓ | ✓ | ✓ | — |
| `src/viewmodels/useAssetKpisViewModel.ts` | ✓ | ✓ | ✓ | ✓ | — |
| `src/viewmodels/useAssetOverviewViewModel.ts` | ✓ | ✓ | ✓ | ✓ | — |
| `src/viewmodels/useAssetSearchViewModel.ts` | ✓ | ✓ | ✓ | ✓ | — |
| `src/viewmodels/useEquipmentPanelViewModel.ts` | ✓ | ✓ | ✓ | ✓ | — |
| `src/viewmodels/useFilePreviewViewModel.ts` | ✓ | ✓ | ✓ | ✓ | — |
| `src/viewmodels/useFilesPanelViewModel.ts` | ✓ | ✓ | ✓ | ✓ | — |
| `src/viewmodels/useHierarchyViewModel.ts` | ✓ | ✓ | ✓ | ✓ | — |
| `src/viewmodels/useTimeSeriesPanelViewModel.ts` | ✓ | Large (>150) | ✓ | ✓ | — |

All non-trivial production files were read. No component file exceeds 150 lines.
