# Design Review — My Asset 360 — round 2

Reviewed: working tree on branch `feat/asset-360` (HEAD `85ffc74` plus the uncommitted redesign), after code review round 3 (Must Fix 0). Rubric: [Flows custom apps quality guidelines](https://docs.cognite.com/cdf/flows/guides/quality-guidelines). Scores were drafted from repo probes and confirmed by the builder after walking the tasks in Fusion.

Since round 1 the app gained an Aura Topbar, an asset header as the page heading, six key-figure tiles, raised blocks (at most two per row, charts on their own row), detail pop-ups for every block and the document preview, a paginated activities table, a maintenance timeline by status, richer trend statistics, Back/Forward between assets, and light/dark mode.

## User and tasks

- **Primary user:** Analyst or reliability engineer working at a desktop, investigating an asset flagged in a shift report (from `App-Brief.md`).
- **Tasks evaluated:**
  1. Find the flagged asset and get oriented from the header and the key figures.
  2. Brief on trends and maintenance: change the time range, open the trends and activities pop-ups, page through and filter the activities.
  3. Check context: open a child asset from the hierarchy and return with Back, preview a document in its pop-up, check equipment.
- **Context:** Desktop, Fusion-hosted. Success means going from a shift-report flag to a briefing in under 15 minutes without opening the historian, SAP or SharePoint (`App-Brief.md` › successCriteria).

## Task walkthrough findings

- **Task 1 — Find and get oriented:** Completed smoothly. The asset name heading, freshness badge and key figures were clear.
- **Task 2 — Trends and maintenance:** Completed smoothly. Charts drew, the range switch worked, the pop-ups opened and closed, and paging and the status filter worked in the activities table.
- **Task 3 — Context:** Completed smoothly. Opening a child asset and returning with Back worked; the document preview opened in its pop-up (covers round 1's gap: the preview was not exercised then); equipment was clear.
- **Issues found earlier in this session and fixed before the walkthrough:** the Documents key figure didn't count "possibly related" files; activities needed scrolling inside the card; blocks blended into the page; content overflowed cards at 100% zoom. All four are fixed; the overflow fix is regression-tested.

## Automated probes (evidence)

| Q | Probe results |
| --- | --- |
| Q1 | `@cognite/aura` 1.51086.0; Aura imported in 21 of 28 production `.tsx`; 0 hex, 0 rgb/hsl, 0 inline `style=`; 0 `aura/no-overriding-styles` warnings; arbitrary values limited to size caps: `max-w-[min(100%,var(--container-8xl))]` (`AssetExplorer.tsx:37`), `max-w-[37.5rem]` prose cap (`AssetHeader.tsx:40,85`, prescribed by DESIGN.md), dialog heights `h-[90vh]`/`max-h-[90vh]` (`DetailDialog.tsx:18,36`), `min-h-[60vh]` (`DocumentPreviewDialog.tsx:22`). Custom surfaces: `src/components/surface.ts` (white card on grey page, Aura tokens only) |
| Q2 | 0 routes (single view, state in host URL incl. open dialog and back/forward history); Aura Topbar with breadcrumb (`AppTopbar.tsx:31`); `<h1>` = asset name (`AssetHeader.tsx:82`); breadcrumb in the hierarchy block; Back/Forward (`AssetHistoryNav.tsx`) |
| Q3 | 0 vague labels; 0 empty buttons; the only input (`AssetSearch.tsx`) has a `<Label>`; 1 placeholder (hint next to the label) |
| Q4 | Loading and error affordances in every data component (`Panel.tsx`, `AssetHeader.tsx`, `KpiStrip.tsx`, `AssetSearch.tsx`, `TimeSeriesPanel.tsx`, `FilesPanel.tsx`, `DocumentPreview.tsx`, `PdfDocument.tsx`, `App.tsx`); 2 `useMutation` sites (`useAssetOverviewViewModel.ts` Atlas brief, `useFilePreviewViewModel.ts`) with progress and error UI; error boundaries at app level, per block and around the open dialog; `aria-live` on search results and the PDF page counter |
| Q5 | 0 `onClick` on `div`/`span`/`li`; 0 `role="button"`; block titles are link buttons (`LINK_TEXT`, hover underline, `aria-haspopup="dialog"`); `RowButton` and key-figure tiles are native buttons with `cursor-pointer`, hover and `focus-visible:shadow-focus-ring` |
| Q6 | No destructive verbs in UI, 0 confirm dialogs needed, 0 CDF write calls (read-only app) |
| Q7 | 18 responsive utilities; viewport meta present; 0 `overflow-x`; 0 fixed-px widths/heights; `Panel.tsx` constrains content to the card width (`data-slot="panel-body"`, tested) |
| Q8 | Empty states in all six blocks, the document preview, the start page (`AssetExplorer.tsx:50`) and "Asset not found" (`AssetHeader.tsx:61`); empty blocks collapse to one line; "Possibly related" documents when none are linked |
| Q9 | Main chunk 671 kB / **~207 kB gzipped** (was 331 kB gzipped in round 1); asset view (~215 kB gz) and PDF viewer split out (`lazy()` ×2); search debounced; every CDF read bounded and cached (code review round 3, 2.3 = 4/5) |
| Q10 | `<img>` 1, with `alt` 1; icon-only buttons 0; `aria-label` ×31; focus styles on custom controls; `tabIndex=-1` 0; charts carry `aria-label` text summaries; Aura Dialog (Base UI) traps focus and closes on Esc; motion behind `motion-safe:`; `eslint-plugin-jsx-a11y` not installed; no axe/contrast scan run |

## Scores

| Question | Score | Rationale | Improvement note |
| --- | --- | --- | --- |
| Q1 Aura consistency | 4 | Aura components and tokens throughout (Topbar, Dialog, DataGrid, Card, Item, Badge, SegmentedControl, Chart); no hard-coded colours, inline styles or override warnings. Two deliberate exceptions: `RowButton` and the white card surface replacing Aura's default card colour for contrast. | Replace `RowButton` if Aura adds a row-action primitive; raise the card-contrast gap with the Aura team so the surface can come from a token. |
| Q2 Navigation & hierarchy | 5 | Topbar breadcrumb and the asset-name heading answer "where am I"; Back/Forward between assets; pop-ups keep the user's place and are restored from shared links. Walkthrough smooth. (Round 1's note — asset name as the page heading — is done.) | — |
| Q3 Labels & language | 5 | Every action is verb + object ("View all 15 activities", "Back to 23-TT-92532", "Brief me with Atlas"); visible search label; error copy names what failed. | — |
| Q4 Feedback & validation | 5 | Distinct loading, error-with-retry and empty states on every block, key figure and pop-up; error boundaries; mutation progress and errors; announced search status. | — |
| Q5 Clickability | 5 | No non-semantic click targets; link-styled block titles with an arrow and hover underline; rows and tiles are buttons with pointer cursor and hover state. (Round 1's cursor gap is fixed.) | — |
| Q6 Error prevention | 5 | Read-only app with no destructive actions; pop-ups close with Esc; Back undoes navigation; every failure offers Try again. | — |
| Q7 Responsive | 5 | Desktop-only by design (brief and SPEC); two-column grid collapses to one; no fixed widths or horizontal scroll; long content truncates inside its card. | — |
| Q8 Empty states | 5 | Every block, the start page, the preview and "Asset not found" explain the empty case and next step; documents suggest "Possibly related" files. | — |
| Q9 Performance | 4 | ~207 kB gzipped main chunk with the asset view and PDF viewer split out; debounced search; bounded, cached, shared reads; key figures open details in one click. | Clear Vite's chunk-size warning (split recharts/DataGrid vendors) and add keyboard shortcuts (e.g. `/` to search, Alt+←/→ for Back/Forward). |
| Q10 Accessibility | 4 | Alt text, labelled charts with text summaries, real buttons with focus rings, focus-trapping dialogs, live regions, reduced motion respected. | Add `eslint-plugin-jsx-a11y`, run an axe/contrast scan in the running app (light and dark), and walk the tasks keyboard-only. |

## Summary

- Average score: 4.7
- Quality level: Excellent

## Must Fix (any score < 3)

- None.

## Should Fix (any score 3 – 3.7)

- None.

## Nice to Fix (any score 3.8 – 4.4)

- **Q1** — `src/components/RowButton.tsx`, `src/components/surface.ts`: replace the custom row button and card surface with Aura primitives/tokens when available.
- **Q9** — Split vendor chunks to clear Vite's size warning; add keyboard shortcuts for search and Back/Forward.
- **Q10** — Add `eslint-plugin-jsx-a11y`, run an axe/contrast scan in light and dark mode, and do a keyboard-only walkthrough.
- **Before submitting** — commit the redesign so the reviewed code has its own SHA (code review round 3 reviewed the working tree).
