# File inventory — My Asset 360

Round: feedback-round-1. Scope: every `.ts`/`.tsx` under `src/` plus `vite.config.ts`, `vitest.config.ts`, `vitest.setup.ts` (no `jest.config.*`). Excluded: `node_modules`, `dist`, `.cognite-bundles`.

Legend: ✓ meets the bar · ~ partial (see Notes) · ✗ fails · n/a not applicable.

| File | Lines | Structure | Quality | Patterns | Tests | Notes |
| ---- | ----: | :-------: | :-----: | :------: | :---: | ----- |
| `src/cognite-file-viewer/CogniteFileViewer.tsx` | 479 | ✓ | ✗ | ~ | ✗ | Vendored from integrate-file-viewer skill; lint-ignored (31 errors in folder); coverage-excluded; 0% covered (479 lines) |
| `src/cognite-file-viewer/DocumentAnnotationOverlay.tsx` | 229 | ✓ | ✗ | ~ | ✗ | Vendored from integrate-file-viewer skill; lint-ignored (31 errors in folder); coverage-excluded; 0% covered (229 lines) |
| `src/cognite-file-viewer/fileResolution.ts` | 132 | ✓ | ✗ | ~ | ✗ | Vendored from integrate-file-viewer skill; lint-ignored (31 errors in folder); coverage-excluded; 0% covered (132 lines) |
| `src/cognite-file-viewer/index.ts` | 40 | ✓ | ✗ | ~ | ✗ | Vendored from integrate-file-viewer skill; lint-ignored (31 errors in folder); coverage-excluded; 0% covered (40 lines) |
| `src/cognite-file-viewer/mimeTypes.ts` | 171 | ✓ | ✗ | ~ | ✗ | Vendored from integrate-file-viewer skill; lint-ignored (31 errors in folder); coverage-excluded; 0% covered (171 lines) |
| `src/cognite-file-viewer/types.ts` | 189 | ✓ | ✗ | ~ | ✗ | Vendored from integrate-file-viewer skill; lint-ignored (31 errors in folder); coverage-excluded; 0% covered (189 lines) |
| `src/cognite-file-viewer/useDocumentAnnotations.ts` | 268 | ✓ | ✗ | ~ | ✗ | Vendored from integrate-file-viewer skill; lint-ignored (31 errors in folder); coverage-excluded; 0% covered (268 lines) |
| `src/cognite-file-viewer/useFileResolver.ts` | 122 | ✓ | ✗ | ~ | ✗ | Vendored from integrate-file-viewer skill; lint-ignored (31 errors in folder); coverage-excluded; 0% covered (122 lines) |
| `src/cognite-file-viewer/useViewport.ts` | 280 | ✓ | ✗ | ~ | ✗ | Vendored from integrate-file-viewer skill; lint-ignored (31 errors in folder); coverage-excluded; 0% covered (280 lines) |
| `src/components/panels/ActivitiesPanel.tsx` | 61 | ✓ | ✓ | ✓ | ~ | Covered via panels.test.tsx (no same-name test file) |
| `src/components/panels/EquipmentPanel.tsx` | 41 | ✓ | ✓ | ✓ | ~ | Covered via panels.test.tsx (no same-name test file) |
| `src/components/panels/FilesPanel.tsx` | 63 | ✓ | ✓ | ✓ | ~ | Covered via panels.test.tsx (no same-name test file) |
| `src/components/panels/HierarchyPanel.tsx` | 73 | ✓ | ✓ | ✓ | ~ | Covered via panels.test.tsx (no same-name test file) |
| `src/components/panels/OverviewPanel.tsx` | 65 | ✓ | ✓ | ✓ | ~ | Covered via panels.test.tsx (no same-name test file) |
| `src/components/panels/panels.test.tsx` | 260 | ✓ | ✓ | ✓ | n/a | Test (260 lines) |
| `src/components/panels/TimeSeriesPanel.tsx` | 100 | ✓ | ✓ | ✓ | ~ | Covered via panels.test.tsx (no same-name test file) |
| `src/components/panels/TrendChart.tsx` | 64 | ✓ | ✓ | ✓ | ~ | Covered via panels.test.tsx (60% lines; recharts callbacks untested) |
| `src/components/AssetExplorer.tsx` | 35 | ✓ | ✓ | ✓ | ~ | Covered via App.test.tsx integration |
| `src/components/AssetSearch.test.tsx` | 82 | ✓ | ✓ | ✓ | n/a | Test (82 lines) |
| `src/components/AssetSearch.tsx` | 69 | ✓ | ✓ | ✓ | ✓ | Has matching test |
| `src/components/AssetView.tsx` | 61 | ✓ | ✓ | ✓ | ~ | Covered via App.test.tsx integration |
| `src/components/CdfFilePreview.tsx` | 47 | ✓ | ✓ | ✓ | ✗ | Lazy viewer adapter; 25% lines |
| `src/components/filePreview.ts` | 17 | ✓ | ✓ | ✓ | ~ | DI context; covered via panels/App tests |
| `src/components/Panel.test.tsx` | 69 | ✓ | ✓ | ✓ | n/a | Test (69 lines) |
| `src/components/Panel.tsx` | 83 | ✓ | ✓ | ✓ | ✓ | Has matching test |
| `src/components/RowButton.tsx` | 20 | ✓ | ✓ | ✓ | ~ | Covered via App.test.tsx integration |
| `src/domain/instance.test.ts` | 73 | ✓ | ✓ | ✓ | n/a | Test (73 lines) |
| `src/domain/instance.ts` | 73 | ✓ | ✓ | ✓ | ✓ | Has matching test |
| `src/domain/models.ts` | 77 | ✓ | ✓ | ✓ | n/a | Types only |
| `src/domain/parse.test.ts` | 138 | ✓ | ✓ | ✓ | n/a | Test (138 lines) |
| `src/domain/parse.ts` | 166 | ✓ | ✓ | ✓ | ✓ | Has matching test |
| `src/domain/timeRange.test.ts` | 30 | ✓ | ✓ | ✓ | n/a | Test (30 lines) |
| `src/domain/timeRange.ts` | 33 | ✓ | ✓ | ✓ | ✓ | Has matching test |
| `src/domain/trend.test.ts` | 23 | ✓ | ✓ | ✓ | n/a | Test (23 lines) |
| `src/domain/trend.ts` | 29 | ✓ | ✓ | ✓ | ✓ | Has matching test |
| `src/lib/format.test.ts` | 54 | ✓ | ✓ | ✓ | n/a | Test (54 lines) |
| `src/lib/format.ts` | 29 | ✓ | ✓ | ✓ | ✓ | Has matching test |
| `src/lib/useDebouncedValue.test.ts` | 31 | ✓ | ✓ | ✓ | n/a | Test (31 lines) |
| `src/lib/useDebouncedValue.ts` | 13 | ✓ | ✓ | ✓ | ✓ | Has matching test |
| `src/lib/utils.ts` | 6 | ✓ | ✓ | ✓ | n/a | cn() helper (scaffold) |
| `src/services/ActivityService.ts` | 40 | ✓ | ✓ | ~ | ✓ | Interface + class; tested in relatedServices.test.ts; instances.list (see 2.1) |
| `src/services/AssetService.test.ts` | 108 | ✓ | ✓ | ✓ | n/a | Test (108 lines) |
| `src/services/AssetService.ts` | 71 | ✓ | ✓ | ✓ | ✓ | Has matching test |
| `src/services/EquipmentService.ts` | 38 | ✓ | ✓ | ~ | ✓ | Interface + class; tested in relatedServices.test.ts; instances.list (see 2.1) |
| `src/services/FileService.ts` | 35 | ✓ | ✓ | ~ | ✓ | Interface + class; tested in relatedServices.test.ts; instances.list (see 2.1) |
| `src/services/LabelService.test.ts` | 71 | ✓ | ✓ | ✓ | n/a | Test (71 lines) |
| `src/services/LabelService.ts` | 56 | ✓ | ✓ | ✓ | ✓ | Has matching test |
| `src/services/relatedFilter.ts` | 19 | ✓ | ✓ | ✓ | ~ | containsAny filter helper; covered via service tests |
| `src/services/relatedServices.test.ts` | 139 | ✓ | ✓ | ✓ | n/a | Test (139 lines) |
| `src/services/ServicesContext.ts` | 50 | ✓ | ✓ | ✓ | ~ | DI context + createServices; covered via relatedServices.test.ts |
| `src/services/TimeSeriesService.test.ts` | 195 | ✓ | ✓ | ✓ | n/a | Test (195 lines) |
| `src/services/TimeSeriesService.ts` | 187 | ✓ | ✓ | ~ | ✓ | getTrends duplicates getLatest call; instances.list (2.1); tested |
| `src/state/AssetViewStateProvider.test.tsx` | 89 | ✓ | ✓ | ✓ | n/a | Test (89 lines) |
| `src/state/AssetViewStateProvider.tsx` | 49 | ✓ | ✓ | ✓ | ✓ | Has matching test |
| `src/state/viewState.test.ts` | 50 | ✓ | ✓ | ✓ | n/a | Test (50 lines) |
| `src/state/viewState.ts` | 77 | ✓ | ✓ | ✓ | ✓ | Has matching test |
| `src/state/viewStateContext.ts` | 24 | ✓ | ✓ | ✓ | ~ | Context + hook; covered via AssetViewStateProvider.test.tsx |
| `src/viewmodels/panelStatus.test.ts` | 20 | ✓ | ✓ | ✓ | n/a | Test (20 lines) |
| `src/viewmodels/panelStatus.ts` | 10 | ✓ | ✓ | ✓ | ✓ | Has matching test |
| `src/viewmodels/settings.ts` | 22 | ✓ | ✓ | ✓ | ~ | DI settings context |
| `src/viewmodels/useActivitiesPanelViewModel.test.tsx` | 100 | ✓ | ✓ | ✓ | n/a | Test (100 lines) |
| `src/viewmodels/useActivitiesPanelViewModel.ts` | 64 | ✓ | ✓ | ✓ | ✓ | Has matching test |
| `src/viewmodels/useAssetOverviewViewModel.test.tsx` | 68 | ✓ | ✓ | ✓ | n/a | Test (68 lines) |
| `src/viewmodels/useAssetOverviewViewModel.ts` | 49 | ✓ | ✓ | ✓ | ✓ | Has matching test |
| `src/viewmodels/useAssetSearchViewModel.test.tsx` | 95 | ✓ | ✓ | ✓ | n/a | Test (95 lines) |
| `src/viewmodels/useAssetSearchViewModel.ts` | 76 | ✓ | ✓ | ✓ | ✓ | Has matching test |
| `src/viewmodels/useEquipmentPanelViewModel.test.tsx` | 58 | ✓ | ✓ | ✓ | n/a | Test (58 lines) |
| `src/viewmodels/useEquipmentPanelViewModel.ts` | 46 | ✓ | ✓ | ✓ | ✓ | Has matching test |
| `src/viewmodels/useFilesPanelViewModel.test.tsx` | 94 | ✓ | ✓ | ✓ | n/a | Test (94 lines) |
| `src/viewmodels/useFilesPanelViewModel.ts` | 57 | ✓ | ✓ | ✓ | ✓ | Has matching test |
| `src/viewmodels/useHierarchyViewModel.test.tsx` | 86 | ✓ | ✓ | ✓ | n/a | Test (86 lines) |
| `src/viewmodels/useHierarchyViewModel.ts` | 62 | ✓ | ✓ | ✓ | ✓ | Has matching test |
| `src/viewmodels/useTimeSeriesPanelViewModel.test.tsx` | 113 | ✓ | ✓ | ✓ | n/a | Test (113 lines) |
| `src/viewmodels/useTimeSeriesPanelViewModel.ts` | 109 | ✓ | ✓ | ✓ | ✓ | Has matching test |
| `src/__mocks__/cdfClient.ts` | 42 | ✓ | ✓ | ✓ | n/a | Test support; excluded from coverage in vitest.config.ts (not an allowed exclude) |
| `src/__mocks__/instances.ts` | 69 | ✓ | ✓ | ✓ | n/a | Test support; excluded from coverage in vitest.config.ts (not an allowed exclude) |
| `src/__mocks__/providers.tsx` | 58 | ✓ | ✓ | ✓ | n/a | Test support; excluded from coverage in vitest.config.ts (not an allowed exclude) |
| `src/__mocks__/services.ts` | 42 | ✓ | ✓ | ✓ | n/a | Test support; excluded from coverage in vitest.config.ts (not an allowed exclude) |
| `src/App.test.tsx` | 177 | ✓ | ✓ | ✓ | n/a | Test (177 lines) |
| `src/App.tsx` | 106 | ✓ | ✓ | ✓ | ✓ | Host connect + providers; no ErrorBoundary; App.test.tsx |
| `src/main.tsx` | 27 | ✓ | ✓ | ✓ | n/a | Bootstrap; allowed coverage exclude |
| `vite.config.ts` | 32 | ✓ | ✓ | ✓ | n/a | Vite + Flows plugins; optimizeDeps.exclude pdfjs-dist |
| `vitest.config.ts` | 51 | ✓ | ✗ | ✓ | n/a | coverage.exclude hides src/cognite-file-viewer/** and src/__mocks__/** (1.4) |
| `vitest.setup.ts` | 1 | ✓ | ✓ | ✓ | n/a | jest-dom setup |

## Production files read in full

All non-test production files in `src/App.tsx`, `src/components/**`, `src/domain/**`, `src/lib/**`, `src/services/**`, `src/state/**`, `src/viewmodels/**` were read. The vendored `src/cognite-file-viewer/**` was read for its SDK calls (`files.retrieve`, `documents.preview`, `instances.query`, raw `client.post` to `/files/downloadlink`), module-level caches, and lint output. Skipped as trivial: `src/domain/models.ts` (types), `src/lib/utils.ts` (`cn()`), barrel `src/cognite-file-viewer/index.ts`.

Total files: 84.
