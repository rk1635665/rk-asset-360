# Design Review — My Asset 360 — round 4

Reviewed: working tree on branch `feat/asset-360` (HEAD `85ffc74` plus uncommitted changes), after code review round 6 (Must Fix 0, Should Fix 0). Rubric: [Flows custom apps quality guidelines](https://docs.cognite.com/cdf/flows/guides/quality-guidelines).

**How this round was scored:** the scores from rounds 2 and 3 are kept, except where the round-3 report set a re-score condition that has since been met. The builder walked the app in Fusion, confirmed the `/`, `[` and `]` shortcuts work and closed the browser-walk item (code review round 5, N1). On that basis Q9 is re-scored; Q10's condition also asks for a keyboard-only task walk, which has not been confirmed, so Q10 is kept. No other input was collected.

Changes since round 3: page shortcuts pause while a pop-up is open; the overview reads a first page of 100 items per list and the full 1,000 only when a pop-up or the yearly timeline needs it; the timeline stats moved into their own component.

## User and tasks

- **Primary user:** Analyst or reliability engineer working at a desktop, investigating an asset flagged in a shift report (from `App-Brief.md`).
- **Tasks evaluated:**
  1. Find the flagged asset and get oriented from the header and the key figures.
  2. Brief on trends and maintenance: change the time range, open the trends and activities pop-ups, page through and filter the activities.
  3. Check context: open a child asset from the hierarchy and return with Back, preview a document in its pop-up, check equipment.
- **Context:** Desktop, Fusion-hosted. Success means going from a shift-report flag to a briefing in under 15 minutes without opening the historian, SAP or SharePoint (`App-Brief.md` › successCriteria).

## Task walkthrough findings

Carried over from round 2 (walked by the builder in Fusion):

- **Task 1 — Find and get oriented:** Completed smoothly.
- **Task 2 — Trends and maintenance:** Completed smoothly; charts drew, pop-ups opened and closed, paging and the status filter worked.
- **Task 3 — Context:** Completed smoothly; Back returned to the asset, the document preview opened in its pop-up, equipment was clear.
Walked by the builder in Fusion for this round:

- **Keyboard shortcuts:** `/`, `[` and `]` work; the browser-walk item (code review round 5, N1) is closed.

## Automated probes (evidence)

| Q | Probe results |
| --- | --- |
| Q1 | `@cognite/aura` 1.51410.0; Aura imported in 27 of 43 production `.tsx` (the rest are small view parts that compose Aura-based components); 0 hex, 0 rgb/hsl, 0 inline `style=`; 0 `aura/no-overriding-styles` warnings; arbitrary values limited to size caps (`AssetExplorer.tsx:37` container, `AssetHeader.tsx:40,85` prose cap per DESIGN.md, `DetailDialog.tsx:18,36` and `DocumentPreviewDialog.tsx:22` dialog heights); custom surfaces in `src/components/surface.ts` (Aura tokens only) |
| Q2 | 0 routes (single view; asset, open dialog and back/forward history in the host URL); Aura Topbar with breadcrumb; `<h1>` = asset name; Back/Forward buttons plus `[` / `]` shortcuts |
| Q3 | 0 vague labels; 0 empty buttons; the only input has a `<Label>`; 1 placeholder (hint next to the label); shortcut hints use Aura `Kbd` |
| Q4 | Loading and error affordances in every data component; 2 `useMutation` sites with progress and error UI; error boundaries at app level, per block and around the open dialog; `aria-live` on search results and the PDF page counter |
| Q5 | 0 `onClick` on `div`/`span`/`li`; 0 `role="button"`; link-styled block titles; buttons with `cursor-pointer`, hover and focus rings |
| Q6 | No destructive verbs, 0 confirm dialogs needed, 0 CDF write calls (read-only app) |
| Q7 | 19 responsive utilities; viewport meta present; 0 `overflow-x`; 0 fixed-px sizes; card content constrained to card width (tested) |
| Q8 | Empty states in all six blocks, the preview, the start page and "Asset not found"; empty blocks collapse to one line; "Possibly related" documents |
| Q9 | Vendor chunks: charts ~137 kB gz, react ~118 kB gz, PDF viewer lazy; main app chunk ~68 kB gz; no chunk-size warning; `lazy()` ×2; overview reads a first page of 100 per list, the full 1,000 only on demand (code review round 6, 2.3 = 5/5); keyboard shortcuts `/`, `[`, `]` (confirmed in Fusion), paused while a pop-up is open |
| Q10 | `<img>` 1, with `alt` 1; icon-only buttons 0; `aria-label` ×31; focus styles on custom controls; `tabIndex=-1` 0; `eslint-plugin-jsx-a11y` recommended rules: 0 findings; axe-core (WCAG 2.1 A/AA) on start page, overview and open dialog: 0 violations (contrast not measurable in happy-dom) |

## Scores

| Question | Score | Rationale | Improvement note |
| --- | --- | --- | --- |
| Q1 Aura consistency | 4 | Kept from round 2. Aura components and tokens throughout; no hard-coded colours, inline styles or override warnings. Deliberate exceptions: `RowButton` and the white card surface. | Replace `RowButton` and the card surface with Aura primitives/tokens when available. |
| Q2 Navigation & hierarchy | 5 | Kept from round 2. Breadcrumb and asset-name heading show location; Back/Forward (now also `[` / `]`); pop-ups restored from shared links. | — |
| Q3 Labels & language | 5 | Kept from round 2. Verb + object actions, visible search label, specific error copy. | — |
| Q4 Feedback & validation | 5 | Kept from round 2. Loading, error-with-retry and empty states everywhere; error boundaries; mutation feedback. | — |
| Q5 Clickability | 5 | Kept from round 2. Semantic click targets with hover, pointer cursor and focus rings. | — |
| Q6 Error prevention | 5 | Kept from round 2. Read-only, no destructive actions; Esc closes pop-ups; Back undoes navigation. | — |
| Q7 Responsive | 5 | Kept from round 2. Desktop-only by design; grid collapses; no fixed widths or horizontal scroll. | — |
| Q8 Empty states | 5 | Kept from round 2. Every empty case explained with a next step. | — |
| Q9 Performance | 5 | Re-scored (was 4): the round-3 condition is met — shortcuts confirmed in Fusion. Fast first paint (68 kB gz main chunk, small first reads, cached shared queries), keyboard shortcuts, common tasks one click from the overview. | — |
| Q10 Accessibility | 4 | Kept. jsx-a11y lint clean, axe scan 0 violations, shortcuts and contrast accepted in the Fusion walk; a keyboard-only walk of the three tasks has not been confirmed. | Walk the three tasks keyboard-only in Fusion. |

## Summary

- Average score: 4.8
- Quality level: Excellent

## Must Fix (any score < 3)

- None.

## Should Fix (any score 3 – 3.7)

- None.

## Nice to Fix (any score 3.8 – 4.4)

- **Q1** — `src/components/RowButton.tsx`, `src/components/surface.ts`: move to Aura primitives/tokens when available.
- **Q10** — Walk the three tasks keyboard-only (Tab, Enter, Esc, shortcuts) in Fusion; re-score once confirmed.
- **Before submitting** — commit the work so the reviewed code has its own SHA.
