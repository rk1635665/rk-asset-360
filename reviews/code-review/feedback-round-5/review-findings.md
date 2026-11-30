# Findings: My Asset 360 — round 5

Reviewed: working tree on `feat/asset-360`, HEAD `85ffc7470300821c0c62682be8b253ec2b9ebd0b` plus the uncommitted work since round 4 (fixes for round-4 N5 and N3, a split of `ActivityTimelinePanel.tsx`, two in-range dev updates). Checks pulled fresh from `cognitedata/builder-skills` (`flows-review-checks`, `code-quality`) with `npx @cognite/cli@latest apps skills pull`; same content as round 4.

## Config inspected

- Coverage config file(s): `vitest.config.ts` (`coverage.include: ['src/**/*.{ts,tsx}']`, `coverage.exclude: ['**/*.test.{ts,tsx}', '**/*.spec.{ts,tsx}', '**/*.d.ts', 'src/main.tsx']`, thresholds lines/statements/functions 80, branches 75).
- Production paths excluded from coverage: **none**.
- Tests excluded from the test run: **none** (`test.exclude` adds only `.claude/**`, `.agents/**`).

## Searches

| Check | Hits (file:line or none) |
| ----- | ------------------------ |
| ErrorBoundary | `src/components/PanelErrorBoundary.tsx`; used in `src/App.tsx` and `src/components/AssetView.tsx` (header, every block, the open dialog) |
| TODO/FIXME/HACK | none |
| useEffect | unchanged from round 4; every listener/timer is cleaned up |
| useQuery in components | none (all in `src/viewmodels`) |
| coverage/test exclude | none beyond the allowed list |
| CDF Raw | none → 2.6 N/A |
| instances.* | `ActivityService.ts:43` list (sorted, caller-chosen `limit`), `:56` aggregate; `AssetService.ts:42,66` search, `:55` retrieve; `EquipmentService.ts:29` search; `FileService.ts:52,66` search; `LabelService.ts:53` retrieve (batched); `TimeSeriesService.ts:122` search. Linked-item reads go through `useLinkedItemsQuery` (`src/viewmodels/queries.ts`): first page 100, full 1,000 only on demand |
| QueuedTaskRunner / 429 | equivalent `ThrottledRequestScheduler` in `src/lib/requestScheduler.ts`, used by every service |
| any / as unknown as | none |
| vi.mock | `src/components/preview/LazyPdfDocument.test.tsx`, `src/components/preview/PdfDocument.test.tsx` — both commented (pdf.js) |
| lint / tsc | `npm run lint` exit 0 (incl. jsx-a11y recommended); `npx tsc --noEmit` exit 0 |
| aura/no-overriding-styles | 0 warnings |
| new CogniteClient | none in production |
| Service classes | 6, each `implements` an interface |
| console.* | none |
| unused files | none |
| eslint-disable / ts-ignore / inline style / hex | none |
| components > 150 lines | none (largest: `TrendChart.tsx` 144, `App.tsx` 136, `ActivityTimelinePanel.tsx` 129) |

## Round 4 items, re-checked

| Round 4 | Status |
| ------- | ------ |
| N1 Walk the round-4 additions in Fusion | **Open** — still needs a browser pass in Fusion (shortcuts, search dismissal, dialogs, dark mode, contrast). |
| N2 Majors blocked by peers | **Unchanged** — React 19 / react-pdf 11 / app-sdk 0.11 / react-table 9 still blocked by peer constraints (documented in `README.md`). New in-range dev patches taken. |
| N3 1,000-item reads in one request | **Fixed** — services take a page size; `useLinkedItemsQuery` reads a shared first page of 100 (`FIRST_PAGE_LIMIT`) and the 1,000 read only when a pop-up (or the yearly timeline) needs the whole list and the first page was cut off. Once loaded, every reader uses the full list; a failed full read is surfaced with retry. Tests: `queries.test.tsx` › "linked-item reads" (5), `EquipmentPanel.test.tsx` › "reads only the first page on the card and the full list in the dialog", `useActivityTimelineViewModel.test.tsx` › "counts every activity…", one page-size test per service. SPEC FR-004a and FR-011 updated. |
| N4 Custom row button | **Unchanged** — no Aura row-action primitive yet. |
| N5 Shortcuts during dialogs | **Fixed** — `useKeyboardShortcuts` ignores keys while any `role="dialog"`/`role="alertdialog"` is in the document. Tests: unit test in `useKeyboardShortcuts.test.tsx`; app-level test in `App.test.tsx` › "keeps the page shortcuts off while a dialog is open" (real Aura dialog; verified to fail without the fix). SPEC FR-029 and README updated. |

## New observations

- **Key figures for very large assets** — the Time series, Equipment and Documents tiles show "100+" until a pop-up has loaded the full list (then the exact count, or "1,000+"). Documented in SPEC FR-004a; the Activities tile uses the exact `/aggregate` count.
- **`ActivityTimelinePanel.tsx`** — split (stats into `TimelineStats.tsx`, with its own test) to stay under 150 lines.

## Must / should / nice

### Must fix

None.

### Should fix

None.

### Nice to fix

- [ ] **N1** — Walk the round-4 and round-5 changes in Fusion (shortcuts `/`, `[`, `]` incl. inside a pop-up; search dismiss; dialogs; dark mode) and check colour contrast in both themes — `src/components/AssetHistoryNav.tsx`, `src/components/AssetSearch.tsx` — 1.1
- [ ] **N2** — Majors blocked by peers: `react`/`react-dom` 19, `react-pdf` 11, `@cognite/app-sdk` 0.11, `@tanstack/react-table` 9 — `package.json`, plan in `README.md` — 1.3
- [ ] **N4** — Custom `RowButton`; replace if Aura adds a row-action primitive — `src/components/RowButton.tsx:9` — 3.1
