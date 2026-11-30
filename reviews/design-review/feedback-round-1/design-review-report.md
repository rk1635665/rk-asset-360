# Design Review — My Asset 360 — round 1

Reviewed commit: `85ffc7451` on branch `feat/asset-360` (code review round 2: Must Fix 0). Rubric: [Flows custom apps quality guidelines](https://docs.cognite.com/cdf/flows/guides/quality-guidelines). Scores were drafted from repo probes and confirmed by the builder after walking the tasks in Fusion.

## User and tasks

- **Primary user:** Analyst or reliability engineer working at a desktop, investigating an asset flagged in a shift report (from `App-Brief.md`).
- **Tasks evaluated:**
  1. Find the flagged asset by name or tag and open it.
  2. Brief on it: read the sensor trends (switching the time range) and the recent maintenance activities.
  3. Check its equipment and open a linked document.
- **Context:** Desktop, Fusion-hosted. Success means going from a shift-report flag to a briefing in under 15 minutes without opening the historian, SAP or SharePoint (`App-Brief.md` › successCriteria).

## Task walkthrough findings

- **Task 1 — Find and open the asset:** Completed smoothly, no problems reported.
- **Task 2 — Trends and activities:** Completed smoothly. Charts rendered in the browser and switching the time range worked. This is the first real-browser confirmation of the charts (the code review listed it as open).
- **Task 3 — Equipment and documents:** The asset had no linked documents, so the panel showed its empty state ("No documents — No files are linked to this asset in CDF."). **The in-app PDF/image preview was not exercised** and should be checked on an asset that has documents.

## Automated probes (evidence)

| Q | Probe results |
| --- | --- |
| Q1 | `@cognite/aura` 1.51086.0; Aura imported in 16 of 20 production `.tsx`; 0 hex, 0 rgb/hsl, 0 inline `style=`; 0 `aura/no-overriding-styles` warnings; arbitrary values: `max-w-[37.5rem]` (`src/components/panels/OverviewPanel.tsx:36`, prescribed by Aura DESIGN.md) and `max-w-[min(100%,var(--container-8xl))]` (`src/components/AssetExplorer.tsx:15`, Aura token) |
| Q2 | 0 routes (single view, state in host URL); `<h1>` in `AssetExplorer.tsx:17`; Aura Breadcrumb in `HierarchyPanel.tsx`; panel focus via SegmentedControl in `AssetView.tsx` |
| Q3 | 0 vague labels; 0 empty buttons; the only input (`AssetSearch.tsx:19`) has a `<Label>`; 1 placeholder (a hint alongside the label) |
| Q4 | Loading and error affordances in every data component (`Panel.tsx`, `AssetSearch.tsx`, `TimeSeriesPanel.tsx`, `ActivitiesPanel.tsx`, `DocumentPreview.tsx`, `PdfDocument.tsx`, `App.tsx`); 1 `useMutation` (`useFilePreviewViewModel.ts`) with progress and error UI; error boundaries in `App.tsx` and `AssetView.tsx`; `aria-live` on search results and PDF page counter |
| Q5 | 0 `onClick` on `div`/`span`/`li`; 0 `role="button"`; actions use Aura `Button` except `RowButton.tsx` (native `<button>` with `focus-visible:shadow-focus-ring`); 0 `cursor-pointer` |
| Q6 | No destructive verbs in UI, 0 confirm dialogs needed, 0 CDF write calls (read-only app) |
| Q7 | 10 responsive utilities (`sm:`/`lg:`); viewport meta present; 0 `overflow-x`; 0 fixed-px widths/heights |
| Q8 | EmptyState in all six panels, the document preview and the first-run screen (`AssetExplorer.tsx:25`) |
| Q9 | Main chunk 1,100 kB / **331 kB gzipped**; PDF viewer split into its own chunk (`lazy()` ×1); search debounced; every CDF read bounded (code review 2.3 = 4/5) |
| Q10 | `<img>` 1, with `alt` 1; icon-only buttons 0; `aria-label` ×14; focus styles via Aura components + `RowButton`; `tabIndex=-1` 0; `eslint-plugin-jsx-a11y` not installed; no axe/contrast scan run |

## Scores

| Question | Score | Rationale | Improvement note |
| --- | --- | --- | --- |
| Q1 Aura consistency | 4 | Aura components and tokens throughout; no hard-coded colours, inline styles or override warnings. One custom control (`RowButton`). | Replace `RowButton` if Aura adds a row-action primitive, or keep it strictly on Aura tokens. |
| Q2 Navigation & hierarchy | 4 | Single view with clear title, search on top, asset breadcrumb and panel focus control; walkthrough was smooth; state survives reload/share. | Make the selected asset's name the page-level heading so "where am I" is answered above the fold. |
| Q3 Labels & language | 5 | Every action is verb + object; the search input has a visible label; error copy names what failed. | — |
| Q4 Feedback & validation | 5 | Distinct loading, error-with-retry and empty states on every panel; error boundaries; mutation feedback; announced search status. | — |
| Q5 Clickability | 4 | No non-semantic click targets; Aura buttons and hover-highlighted Item rows. | Give `RowButton` a pointer cursor (Tailwind v4 defaults buttons to the arrow). |
| Q6 Error prevention | 5 | Read-only app with no destructive actions; every failure offers Try again. | — |
| Q7 Responsive | 5 | Desktop-only by design (brief and SPEC); grids collapse cleanly, no fixed widths or horizontal scroll. | — |
| Q8 Empty states | 5 | Every panel and the first-run screen explain the empty case and the next step; confirmed in the walkthrough (documents). | — |
| Q9 Performance | 4 | 331 kB gzipped, PDF viewer lazy-loaded, debounced search, bounded and cached reads; one search shows everything. | Split the 1.1 MB main chunk (e.g. lazy-load charts) to clear Vite's size warning; consider keyboard shortcuts for search/panel focus. |
| Q10 Accessibility | 4 | Alt text, labelled lists and charts, text summaries for charts, real buttons with focus rings, live regions. | Add `eslint-plugin-jsx-a11y`, run an axe/contrast scan in the running app, and walk the tasks keyboard-only. |

## Summary

- Average score: 4.5
- Quality level: Excellent

## Must Fix (any score < 3)

- None.

## Should Fix (any score 3 – 3.7)

- None.

## Nice to Fix (any score 3.8 – 4.4)

- **Q1 / Q5** — `src/components/RowButton.tsx`: add a pointer cursor; replace with an Aura primitive if one becomes available.
- **Q2** — `src/components/AssetView.tsx` / `src/components/panels/OverviewPanel.tsx`: show the selected asset's name as the page-level heading.
- **Q9** — Split the main bundle (lazy-load the chart code) to bring the main chunk under Vite's 500 kB warning.
- **Q10** — Add `eslint-plugin-jsx-a11y`, run an axe/contrast scan, and do a keyboard-only walkthrough.
- **Walkthrough gap** — Task 3's document preview wasn't exercised (no linked files). Open a PDF and an image on an asset that has documents before submitting the screen recording.
