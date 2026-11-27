# File inventory — My Asset 360

Round: feedback-round-2 · Commit `dc313be4fd92ce9c0120fc3920fdad0e9cc76bbf`. Scope: every `.ts`/`.tsx` under `src/` plus `vite.config.ts`, `vitest.config.ts`, `vitest.setup.ts` (no `jest.config.*`). Excluded: `node_modules`, `dist`, `.cognite-bundles`. The vendored `src/cognite-file-viewer/` from round 1 has been removed.

Legend: ✓ meets the bar · ~ partial (see Notes) · ✗ fails · n/a not applicable.

| File | Lines | Structure | Quality | Patterns | Tests | Notes |
| ---- | ----: | :-------: | :-----: | :------: | :---: | ----- |
| `src/components/panels/ActivitiesPanel.test.tsx` | 60 | ✓ | ✓ | ✓ | n/a | Test (60 lines) |
| `src/components/panels/ActivitiesPanel.tsx` | 70 | ✓ | ✓ | ✓ | ✓ | Has matching test |
| `src/components/panels/EquipmentPanel.test.tsx` | 52 | ✓ | ✓ | ✓ | n/a | Test (52 lines) |
| `src/components/panels/EquipmentPanel.tsx` | 45 | ✓ | ✓ | ✓ | ✓ | Has matching test |
| `src/components/panels/FilesPanel.test.tsx` | 58 | ✓ | ✓ | ✓ | n/a | Test (58 lines) |
| `src/components/panels/FilesPanel.tsx` | 64 | ✓ | ✓ | ✓ | ✓ | Has matching test |
| `src/components/panels/HierarchyPanel.test.tsx` | 63 | ✓ | ✓ | ✓ | n/a | Test (63 lines) |
| `src/components/panels/HierarchyPanel.tsx` | 73 | ✓ | ✓ | ✓ | ✓ | Has matching test |
| `src/components/panels/OverviewPanel.test.tsx` | 59 | ✓ | ✓ | ✓ | n/a | Test (59 lines) |
| `src/components/panels/OverviewPanel.tsx` | 65 | ✓ | ✓ | ✓ | ✓ | Has matching test |
| `src/components/panels/TimeSeriesPanel.test.tsx` | 97 | ✓ | ✓ | ✓ | n/a | Test (97 lines) |
| `src/components/panels/TimeSeriesPanel.tsx` | 102 | ✓ | ✓ | ✓ | ✓ | Has matching test |
| `src/components/panels/TrendChart.test.tsx` | 45 | ✓ | ✓ | ✓ | n/a | Test (45 lines) |
| `src/components/panels/TrendChart.tsx` | 64 | ✓ | ✓ | ✓ | ✓ | Has matching test |
| `src/components/preview/DocumentPreview.test.tsx` | 97 | ✓ | ✓ | ✓ | n/a | Test (97 lines) |
| `src/components/preview/DocumentPreview.tsx` | 83 | ✓ | ✓ | ✓ | ✓ | Has matching test |
| `src/components/preview/LazyPdfDocument.test.tsx` | 19 | ✓ | ✓ | ✓ | n/a | Test (19 lines) |
| `src/components/preview/LazyPdfDocument.tsx` | 23 | ✓ | ✓ | ✓ | ✓ | Has matching test |
| `src/components/preview/PdfDocument.test.tsx` | 66 | ✓ | ✓ | ✓ | n/a | Test (66 lines) |
| `src/components/preview/PdfDocument.tsx` | 68 | ✓ | ✓ | ✓ | ✓ | Has matching test |
| `src/components/preview/pdfRenderer.test.tsx` | 25 | ✓ | ✓ | ✓ | n/a | Test (25 lines) |
| `src/components/preview/pdfRenderer.ts` | 15 | ✓ | ✓ | ✓ | ✓ | Has matching test |
| `src/components/AssetExplorer.tsx` | 35 | ✓ | ✓ | ✓ | ~ | Page layout; covered by App.test.tsx |
| `src/components/AssetSearch.test.tsx` | 82 | ✓ | ✓ | ✓ | n/a | Test (82 lines) |
| `src/components/AssetSearch.tsx` | 69 | ✓ | ✓ | ✓ | ✓ | Has matching test |
| `src/components/AssetView.test.tsx` | 56 | ✓ | ✓ | ✓ | n/a | Test (56 lines) |
| `src/components/AssetView.tsx` | 85 | ✓ | ✓ | ✓ | ✓ | Has matching test |
| `src/components/LimitNote.tsx` | 10 | ✓ | ✓ | ✓ | ~ | Trivial markup; covered by panel tests |
| `src/components/Panel.test.tsx` | 69 | ✓ | ✓ | ✓ | n/a | Test (69 lines) |
| `src/components/Panel.tsx` | 83 | ✓ | ✓ | ✓ | ✓ | Has matching test |
| `src/components/PanelErrorBoundary.test.tsx` | 68 | ✓ | ✓ | ✓ | n/a | Test (68 lines) |
| `src/components/PanelErrorBoundary.tsx` | 56 | ✓ | ✓ | ✓ | ✓ | Has matching test |
| `src/components/RowButton.tsx` | 20 | ✓ | ✓ | ✓ | ~ | Trivial markup (button filling an Aura Item row); covered by AssetSearch/Hierarchy tests |
| `src/domain/fileKind.test.ts` | 38 | ✓ | ✓ | ✓ | n/a | Test (38 lines) |
| `src/domain/fileKind.ts` | 48 | ✓ | ✓ | ✓ | ✓ | Has matching test |
| `src/domain/instance.test.ts` | 73 | ✓ | ✓ | ✓ | n/a | Test (73 lines) |
| `src/domain/instance.ts` | 73 | ✓ | ✓ | ✓ | ✓ | Has matching test |
| `src/domain/models.ts` | 89 | ✓ | ✓ | ✓ | n/a | Types only |
| `src/domain/parse.test.ts` | 138 | ✓ | ✓ | ✓ | n/a | Test (138 lines) |
| `src/domain/parse.ts` | 166 | ✓ | ✓ | ✓ | ✓ | Has matching test |
| `src/domain/timeRange.test.ts` | 30 | ✓ | ✓ | ✓ | n/a | Test (30 lines) |
| `src/domain/timeRange.ts` | 33 | ✓ | ✓ | ✓ | ✓ | Has matching test |
| `src/domain/trend.test.ts` | 23 | ✓ | ✓ | ✓ | n/a | Test (23 lines) |
| `src/domain/trend.ts` | 29 | ✓ | ✓ | ✓ | ✓ | Has matching test |
| `src/host/hostActions.test.tsx` | 35 | ✓ | ✓ | ✓ | n/a | Test (35 lines) |
| `src/host/hostActions.ts` | 26 | ✓ | ✓ | ✓ | ✓ | Has matching test |
| `src/lib/base64.test.ts` | 19 | ✓ | ✓ | ✓ | n/a | Test (19 lines) |
| `src/lib/base64.ts` | 10 | ✓ | ✓ | ✓ | ✓ | Has matching test |
| `src/lib/chartFormat.test.ts` | 26 | ✓ | ✓ | ✓ | n/a | Test (26 lines) |
| `src/lib/chartFormat.ts` | 21 | ✓ | ✓ | ✓ | ✓ | Has matching test |
| `src/lib/format.test.ts` | 61 | ✓ | ✓ | ✓ | n/a | Test (61 lines) |
| `src/lib/format.ts` | 39 | ✓ | ✓ | ✓ | ✓ | Has matching test |
| `src/lib/requestScheduler.test.ts` | 150 | ✓ | ✓ | ✓ | n/a | Test (150 lines) |
| `src/lib/requestScheduler.ts` | 106 | ✓ | ✓ | ✓ | ✓ | Has matching test |
| `src/lib/useDebouncedValue.test.ts` | 31 | ✓ | ✓ | ✓ | n/a | Test (31 lines) |
| `src/lib/useDebouncedValue.ts` | 13 | ✓ | ✓ | ✓ | ✓ | Has matching test |
| `src/lib/useElementWidth.test.tsx` | 64 | ✓ | ✓ | ✓ | n/a | Test (64 lines) |
| `src/lib/useElementWidth.ts` | 21 | ✓ | ✓ | ✓ | ✓ | Has matching test |
| `src/lib/utils.ts` | 6 | ✓ | ✓ | ✓ | ~ | cn() helper (scaffold); trivial |
| `src/services/ActivityService.test.ts` | 46 | ✓ | ✓ | ✓ | n/a | Test (46 lines) |
| `src/services/ActivityService.ts` | 53 | ✓ | ✓ | ✓ | ✓ | Has matching test |
| `src/services/AssetService.test.ts` | 117 | ✓ | ✓ | ✓ | n/a | Test (117 lines) |
| `src/services/AssetService.ts` | 77 | ✓ | ✓ | ✓ | ✓ | Has matching test |
| `src/services/EquipmentService.test.ts` | 50 | ✓ | ✓ | ✓ | n/a | Test (50 lines) |
| `src/services/EquipmentService.ts` | 40 | ✓ | ✓ | ✓ | ✓ | Has matching test |
| `src/services/FileService.test.ts` | 126 | ✓ | ✓ | ✓ | n/a | Test (126 lines) |
| `src/services/FileService.ts` | 80 | ✓ | ✓ | ✓ | ✓ | Has matching test |
| `src/services/LabelService.test.ts` | 72 | ✓ | ✓ | ✓ | n/a | Test (72 lines) |
| `src/services/LabelService.ts` | 62 | ✓ | ✓ | ✓ | ✓ | Has matching test |
| `src/services/relatedFilter.test.ts` | 27 | ✓ | ✓ | ✓ | n/a | Test (27 lines) |
| `src/services/relatedFilter.ts` | 35 | ✓ | ✓ | ✓ | ✓ | Has matching test |
| `src/services/ServicesContext.test.tsx` | 60 | ✓ | ✓ | ✓ | n/a | Test (60 lines) |
| `src/services/ServicesContext.ts` | 64 | ✓ | ✓ | ✓ | ✓ | Has matching test |
| `src/services/TimeSeriesService.test.ts` | 212 | ✓ | ✓ | ✓ | n/a | Test (212 lines) |
| `src/services/TimeSeriesService.ts` | 204 | ✓ | ✓ | ✓ | ✓ | Has matching test |
| `src/state/AssetViewStateProvider.test.tsx` | 89 | ✓ | ✓ | ✓ | n/a | Test (89 lines) |
| `src/state/AssetViewStateProvider.tsx` | 49 | ✓ | ✓ | ✓ | ✓ | Has matching test |
| `src/state/viewState.test.ts` | 50 | ✓ | ✓ | ✓ | n/a | Test (50 lines) |
| `src/state/viewState.ts` | 77 | ✓ | ✓ | ✓ | ✓ | Has matching test |
| `src/state/viewStateContext.ts` | 24 | ✓ | ✓ | ✓ | ~ | Context + hook; covered by AssetViewStateProvider.test.tsx |
| `src/viewmodels/panelStatus.test.ts` | 20 | ✓ | ✓ | ✓ | n/a | Test (20 lines) |
| `src/viewmodels/panelStatus.ts` | 10 | ✓ | ✓ | ✓ | ✓ | Has matching test |
| `src/viewmodels/settings.ts` | 25 | ✓ | ✓ | ✓ | ~ | DI settings context (constants) |
| `src/viewmodels/useActivitiesPanelViewModel.test.tsx` | 105 | ✓ | ✓ | ✓ | n/a | Test (105 lines) |
| `src/viewmodels/useActivitiesPanelViewModel.ts` | 80 | ✓ | ✓ | ✓ | ✓ | Has matching test |
| `src/viewmodels/useAssetOverviewViewModel.test.tsx` | 68 | ✓ | ✓ | ✓ | n/a | Test (68 lines) |
| `src/viewmodels/useAssetOverviewViewModel.ts` | 49 | ✓ | ✓ | ✓ | ✓ | Has matching test |
| `src/viewmodels/useAssetSearchViewModel.test.tsx` | 95 | ✓ | ✓ | ✓ | n/a | Test (95 lines) |
| `src/viewmodels/useAssetSearchViewModel.ts` | 76 | ✓ | ✓ | ✓ | ✓ | Has matching test |
| `src/viewmodels/useEquipmentPanelViewModel.test.tsx` | 69 | ✓ | ✓ | ✓ | n/a | Test (69 lines) |
| `src/viewmodels/useEquipmentPanelViewModel.ts` | 49 | ✓ | ✓ | ✓ | ✓ | Has matching test |
| `src/viewmodels/useFilePreviewViewModel.test.tsx` | 71 | ✓ | ✓ | ✓ | n/a | Test (71 lines) |
| `src/viewmodels/useFilePreviewViewModel.ts` | 47 | ✓ | ✓ | ✓ | ✓ | Has matching test |
| `src/viewmodels/useFilesPanelViewModel.test.tsx` | 94 | ✓ | ✓ | ✓ | n/a | Test (94 lines) |
| `src/viewmodels/useFilesPanelViewModel.ts` | 60 | ✓ | ✓ | ✓ | ✓ | Has matching test |
| `src/viewmodels/useHierarchyViewModel.test.tsx` | 86 | ✓ | ✓ | ✓ | n/a | Test (86 lines) |
| `src/viewmodels/useHierarchyViewModel.ts` | 62 | ✓ | ✓ | ✓ | ✓ | Has matching test |
| `src/viewmodels/useTimeSeriesPanelViewModel.test.tsx` | 112 | ✓ | ✓ | ✓ | n/a | Test (112 lines) |
| `src/viewmodels/useTimeSeriesPanelViewModel.ts` | 114 | ✓ | ✓ | ✓ | ✓ | Has matching test |
| `src/__mocks__/cdfClient.ts` | 56 | ✓ | ✓ | ✓ | n/a | Test support; measured by coverage |
| `src/__mocks__/instances.ts` | 69 | ✓ | ✓ | ✓ | n/a | Test support; measured by coverage |
| `src/__mocks__/providers.tsx` | 90 | ✓ | ✓ | ✓ | n/a | Test support; measured by coverage |
| `src/__mocks__/services.ts` | 50 | ✓ | ✓ | ✓ | n/a | Test support; measured by coverage |
| `src/App.test.tsx` | 188 | ✓ | ✓ | ✓ | n/a | Test (188 lines) |
| `src/App.tsx` | 120 | ✓ | ✓ | ✓ | ✓ | Host connect, providers, app-level error boundary; App.test.tsx (integration) |
| `src/main.tsx` | 27 | ✓ | ✓ | ✓ | n/a | Bootstrap; allowed coverage exclude |
| `vite.config.ts` | 32 | ✓ | ✓ | ✓ | n/a | Flows plugins; optimizeDeps.exclude pdfjs-dist |
| `vitest.config.ts` | 39 | ✓ | ✓ | ✓ | n/a | Coverage: all of src/ except tests, *.d.ts, main.tsx; 80% thresholds |
| `vitest.setup.ts` | 1 | ✓ | ✓ | ✓ | n/a | jest-dom setup |

## Production files read in full

Every non-test production file under `src/` was read: `App.tsx`, `components/**` (including `preview/`), `domain/**`, `host/**`, `lib/**`, `services/**`, `state/**`, `viewmodels/**`. Skipped as trivial: `src/domain/models.ts` (types), `src/lib/utils.ts` (`cn()`).

Total files: 109.
