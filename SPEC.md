# Feature Specification: My Asset 360

<!--
  This is your app's living product spec. Edit it directly or ask your coding
  agent to collaborate with you on it.
-->

One asset view for reliability engineers: open an asset flagged in a shift
report and see its hierarchy, sensor trends, maintenance activities, equipment
and documents in one place, so they don't have to switch between the
historian, SAP and SharePoint. See `App-Brief.md` for persona, problem and
support details.

## User Scenarios & Testing

### User Stories

1. **(P1) Brief on a flagged asset.** As a reliability engineer reviewing a
   shift report, I want one asset view that brings together sensor trends,
   maintenance history and documents, so that I can go from flag to briefing
   in under 15 minutes without switching tools.
2. **(P1) Find the flagged asset.** As a reliability engineer, I want to find
   an asset by name, tag or alias, so that I can open it straight from the
   identifier written in the shift report.
3. **(P2) Understand where the asset sits.** As a reliability engineer, I want
   to see the asset's parent chain and children, so that I can judge the
   impact on the wider system and jump to related assets.
4. **(P2) Share the briefing.** As a reliability engineer, I want to copy a
   link that reopens exactly the asset and time range I'm looking at, so that
   a colleague or the planning meeting sees the same picture.

### Acceptance Scenarios

- **Given** the asset search is open, **when** the user types part of an
  asset's name, tag or alias, **then** matching `CogniteAsset` instances are
  listed with name and description within 2 seconds.
- **Given** a search result, **when** the user selects it, **then** the asset
  view opens with an overview panel (name, description, tags, aliases, source
  ID, asset class, asset type) and panels for time series, activities,
  equipment, files and hierarchy.
- **Given** an open asset with linked `CogniteTimeSeries`, **when** the time
  series panel loads, **then** each numeric series shows a trend for the
  selected time range (default: last 7 days) with its unit.
- **Given** an open asset with linked `CogniteActivity` instances, **when**
  the activities panel loads, **then** activities are listed newest first by
  `startTime` (falling back to `scheduledStartTime`), with name, description,
  source ID and start/end times.
- **Given** an open asset with linked `CogniteFile` instances, **when** the
  user picks a file, **then** it previews in the app; if `isUploaded` is false,
  the file is listed but marked "Not uploaded" and can't be opened.
- **Given** an asset with no linked files (or time series, or activities),
  **when** that panel loads, **then** it shows an empty state that names the
  missing data, and the other panels are unaffected.
- **Given** one panel's request fails (for example, a 403 or timeout on
  files), **when** the asset view renders, **then** only that panel shows an
  error with a retry action, and every other panel still renders its data.
- **Given** the user has selected an asset and time range, **when** they
  reload the page or open a copied link, **then** the same asset, time range,
  focused panel and open document are restored.

## Requirements

### Functional Requirements

#### Find an asset

- FR-001: System MUST let the user search `cdf_cdm.CogniteAsset:v1` by text
  over `name`, `description`, `tags` and `aliases`, using the instances search
  endpoint.
- FR-002: System MUST show search results with `name` and `description`, and
  the parent asset's name when available.

#### Asset overview and hierarchy

- FR-003: System MUST show the selected asset as the page heading: `name`,
  `description`, `tags`, `aliases`, `sourceId`, `assetClass` and `type`
  (the last two via their direct relations to `CogniteAssetClass` and
  `CogniteAssetType`), plus `source` (as the `CogniteSourceSystem` name),
  `sourceUpdatedTime` and `root` when present. Fields without a value are
  left out rather than shown as dashes.
- FR-004: System MUST show the asset's ancestor chain from `path` (root
  first) and its direct `children`, and let the user navigate to any of them.
- FR-004a: Lists of children, time series, equipment and files are read with
  DMS search (max 1,000 per request, no cursor). The overview reads a first
  page of 100 of each; the full 1,000 is read only when a dialog needs the
  whole list and the first page was cut off (key figures show "100+" until
  then). When a list reaches the limit it was read with, the panel MUST say
  "Showing the first N … More may be linked to this asset in CDF" instead of
  truncating silently.

#### Sensor trends (historian replacement)

- FR-005: System MUST list time series linked to the asset by filtering
  `CogniteTimeSeries` with `containsAny` on `assets` = the asset's instance ID.
- FR-006: System MUST fetch datapoints for those series from the datapoints
  API, identifying each series by `instanceId` (`space` + `externalId`), and
  use aggregates (not raw datapoints) for ranges longer than 1 day.
- FR-006a: When a series has no data in the selected range ending now, the
  chart MUST instead show the same-length period ending at that series'
  latest data point, and say so ("No recent data. Showing the period up to
  the last data point, [date]").
- FR-007: System MUST let the user change the time range (24 h, 7 d, 30 d,
  90 d). Non-numeric (`string`, `state`) series MUST show their latest value
  instead of a trend.
- FR-008: System MUST show each series' unit as the `symbol` of its `unit`
  (`CogniteUnit`), falling back to `sourceUnit`.
- FR-008a: System MUST chart at most 6 numeric series at once and list the
  rest with their latest value.

#### Maintenance history (SAP replacement)

- FR-009: System MUST list activities linked to the asset by filtering
  `CogniteActivity` with `containsAny` on `assets` = the asset's instance ID,
  sorted newest first.
- FR-010: System MUST show each activity's `name`, `description`, `sourceId`,
  `startTime`/`endTime` and `scheduledStartTime`/`scheduledEndTime`, with a
  status: **Completed** (has `endTime`), **Planned** (no `endTime`, start in
  the future) or **No end date** (no `endTime`, start in the past or unknown).
  CDF can't tell whether past work without an end time is still open, so the
  app doesn't claim it is.
- FR-011: System MUST read the newest 100 activities first, then the newest
  1,000 (the DMS maximum) when more exist and the timeline or the table needs
  them, and say so when even more exist; the exact total
  comes from an `aggregate` count. The overview card shows the five newest
  (no scrolling); **View all** opens the full table in a dialog with page
  numbers (10 per page), not a "load more" list.
- FR-011a: Activities MUST be shown as a table (Aura DataGrid) with Activity,
  Work order, Start, End (dates only), Duration and Status columns. All-caps
  source names are shown in sentence case (tags and short abbreviations kept),
  with the original name on hover. The work order is read from the
  description (for example `FAO-154444`), else the name, else `sourceId`.
  Activities on the same work order are grouped under one expandable row. A
  status filter (All / Completed / Planned / No end date, with counts of the
  activities) is host-synced (FR-017).

#### Equipment

- FR-012: System MUST list equipment on the asset through the single direct
  relation `CogniteEquipment.asset` (searched with an `equals` filter), showing `name`,
  `manufacturer`, `serialNumber` and `equipmentType`.

#### Documents (SharePoint replacement)

- FR-013: System MUST list files linked to the asset by filtering
  `CogniteFile` with `containsAny` on `assets` = the asset's instance ID,
  showing `name`, `mimeType`, `directory` and `category`.
- FR-014: System MUST preview uploaded files in a dialog over the page: PDFs (paged, via
  react-pdf/pdf.js, loaded on demand), images and text. It gets a download
  link from the Files API by `instanceId` and downloads the bytes from the
  CDF cluster (allowed by the Flows CSP). Other types (for example Office
  documents) show "Preview not available" with **Open in new tab**, which
  opens the download link through the host's `navigateExternal`. Files with
  `isUploaded` = false MUST be listed but not openable.

#### Briefing aids

- FR-020: Above the panels, a key-figures strip MUST show: last data point
  (newest latest value across the asset's series, with relative time and a
  warning when older than 24 hours), number of time series, number of
  activities (exact, from a DMS `aggregate` count with the same
  `containsAny` filter), last maintenance (newest activity that has
  started), number of equipment and number of documents (when none are
  linked, the number of "possibly related" documents, labelled as such).
  Each tile opens the matching detail dialog. Each figure loads
  and fails on its own; all but the activity count reuse panel queries.
- FR-021: Each trend MUST show the raw latest value (the same value the
  series list shows), a min–max band from the aggregates, a stale-data
  warning when the latest point is older than 24 hours ("Live" otherwise),
  and dashed markers at the start of loaded activities that fall inside the
  charted window, listed with their dates under the chart. A statistics row
  shows the period average, minimum and maximum (with when they occurred),
  change over the period (absolute and %), range and number of aggregate
  points with their granularity; the chart also draws the period average
  and marks the highest and lowest points. Axis labels show the time of day
  for windows up to two days and the date for longer ones. Every chart keeps
  a text summary.
- FR-022: A maintenance timeline MUST show activities per year, stacked by
  status (first year with activity to the current year, at most 15 years),
  with total, busiest year, average per year and share completed. Its
  dialog adds a larger chart and a table per year. DMS histograms only
  bucket numeric properties, so it is built from one bounded `/list` of the
  newest 1,000 activities, and says so when there are more.
- FR-023: When no file is linked to the asset, the documents panel MUST
  suggest up to 10 files whose `name` or `description` mentions the asset
  name (`/search` on `CogniteFile`), clearly labelled "Possibly related",
  with the same preview.
- FR-024: The asset header MUST offer **Brief me with Atlas**: it opens the
  Fusion Atlas sidebar (`sendAgentLayoutMode`) and starts a new conversation
  (`sendAgentMessage`) with the asset's name, IDs, description, series count,
  newest data point and latest activity. It reports a failure inline.
- FR-025: The app MUST have one Aura Topbar: app mark, breadcrumb
  (My Asset 360 › asset name; the first segment returns to the start page),
  a light/dark theme switcher (saved in local storage, a personal
  preference rather than shared view state) and an Atlas launcher.
- FR-026: The overview MUST show raised blocks (white with a border and
  shadow on a grey page; dark-mode equivalents) with at most two blocks per
  row, and every chart on a row of its own: header, key figures, sensor
  trends, then recent maintenance beside hierarchy, then the timeline, then
  documents beside equipment. Each block has a decorative icon, and its
  title is a link that opens a detail dialog (trends, activities, timeline,
  hierarchy, equipment, documents); the document preview is a dialog too.
  Dialogs close with Esc, the close button or a click outside; the open
  dialog is host-synced (FR-017). Links and navigating rows take the link
  colour with an underline on hover. Empty blocks collapse to one line.
- FR-028: The app MUST offer **Back to <asset>** and **Forward** buttons that
  move between the assets the user opened (search, hierarchy, breadcrumb),
  like a browser. The last 5 steps each way are kept in the host-synced
  state, so they survive a reload.
- FR-029: Keyboard shortcuts: `/` focuses the asset search; `[` and `]` go back
  and forward between assets. They never fire while the user is typing in a
  field, holds a modifier key or has a dialog open (so they never act on the
  page behind a pop-up), and are shown next to the controls. The search
  results close on Escape or a click outside and reopen on focus or click.
- FR-027: Panels and key figures MUST enter with Aura motion: ~400 ms
  entrance easing, 33 ms stagger, no exit stagger, nothing when the user
  prefers reduced motion. Colours MUST be Aura tokens only: `chart-*` for
  plotted data, `decorative-*` for key-figure accents, semantic
  success/warning/critical for status.

#### Resilience, state and sharing

- FR-015: Each panel (asset header, key figures, hierarchy, time series, activities, timeline,
  equipment, files) MUST load, fail and retry independently. One panel's
  failure MUST NOT blank or block any other panel.
- FR-015a: A render-time error in a panel MUST be contained to that panel by
  an error boundary with **Try again**; the rest of the page keeps working.
- FR-016: Each panel MUST have distinct loading, empty and error states.
- FR-017: System MUST sync the selected asset (`space` + `externalId`),
  time range, open detail dialog, search query, open document and activity
  status filter to the host
  with `syncInternalState`, and restore them from `initialState` on load.
- FR-018: System MUST read CDF through the SDK client from
  `useCogniteSdk()` and never hardcode the cluster URL or project.
- FR-019: All CDF requests MUST go through one shared scheduler that caps
  concurrency (8 in flight) and retries 429/502/503/504 at most 3 times with
  exponential backoff and full jitter, honouring `Retry-After`.

## Success Criteria

- SC-001: A reliability engineer goes from an asset flagged in a shift report
  to a usable briefing in under 15 minutes (baseline today: 1 hour or more).
- SC-002: 80% of sessions finish without the user opening another tool
  (historian, SAP or SharePoint).
- SC-003: Panels fail independently: when any one data source is unavailable,
  the rest of the asset view still renders (covered by FR-015 tests).
- SC-004: The asset view's first panel shows data within 3 seconds of
  selecting an asset, on a project the size of the sandbox (about 1,100
  assets and 14,500 activities).

## Clarifications

- **SAP work orders vs. `CogniteActivity`.** CogniteCore has no
  maintenance-order type, status or priority. This spec treats SAP work
  orders as `CogniteActivity` and derives "open" from an empty `endTime`.
  `cdf_idm.CogniteMaintenanceOrder` / `CogniteNotification` have status and
  priority, but adopting them goes beyond `cdf_cdm`. Decide before planning.
- **Activity status (resolved).** Historical activities without `endTime`
  are labelled "No end date" rather than "Open" (FR-010).
- **Source labelling.** `CogniteSourceSystem` has no instances in the
  inspected project, so panels can't label data as "SAP", "historian" or
  "SharePoint" from `source`. This spec labels panels by data type instead.
- **Entry point from the shift report.** Is the flag a free-text identifier
  (search covers it) or a link from another app (needs a deep link carrying
  the asset's `space` + `externalId`)?
- **Target project data.** Instance counts below come from
  `sandbox-ltts-dev`. Confirm that `publicdatacdm` (the deploy target in
  `app.json`) has assets with linked time series, activities and files.

## Assumptions

- Read-only for v1: the app never writes instances, datapoints or files.
- Desktop only (persona works at a desk); mobile and tablet layouts are out
  of scope for v1.
- Parsing shift reports is out of scope; the user brings the asset
  identifier.
- Assets are contextualised: time series, activities and files reference
  assets through their `assets` lists. Documents are sparse in the inspected
  project (many files have an empty `assets` list), so the files empty state
  is the common case and must be clear.
- No AI or agent features in v1.

---

## Data Models & CDF Integration *(mandatory)*

### Existing views

All views are from Cognite's Core Data Model, `cdf_cdm/CogniteCore/v1`.

| View | Used for | Key properties and relations |
| --- | --- | --- |
| `cdf_cdm.CogniteAsset:v1` | Search, header, hierarchy | `name`, `description`, `tags`, `aliases`, `sourceId`, `source`, `sourceUpdatedTime`, `parent`, `root`, `path` (list, max 100), `assetClass`, `type`; reverse: `children`, `equipment`, `timeSeries`, `activities`, `files` |
| `cdf_cdm.CogniteTimeSeries:v1` | Sensor trends | `name`, `type` (`numeric` / `string` / `state`), `isStep`, `unit`, `sourceUnit`, `assets` (list, max 1,200) |
| `cdf_cdm.CogniteActivity:v1` | Maintenance history | `name`, `description`, `sourceId`, `startTime`, `endTime`, `scheduledStartTime`, `scheduledEndTime`, `assets` (list, max 1,200), `equipment`, `timeSeries` |
| `cdf_cdm.CogniteEquipment:v1` | Equipment panel | `name`, `manufacturer`, `serialNumber`, `equipmentType`, `asset` (single direct relation), `files` |
| `cdf_cdm.CogniteFile:v1` | Documents | `name`, `mimeType`, `directory`, `isUploaded`, `uploadedTime`, `category`, `assets` (list, max 1,200) |
| `cdf_cdm.CogniteAssetClass:v1`, `CogniteAssetType:v1`, `CogniteSourceSystem:v1`, `CogniteEquipmentType:v1`, `CogniteFileCategory:v1`, `CogniteUnit:v1` | Display labels only | `name` |

**How relations are read.** This decides the query design:

- `CogniteAsset.timeSeries`, `.activities` and `.files` are reverse relations
  through **list** direct relations (`assets`). The `/query` endpoint can't
  traverse those
  ([docs](https://docs.cognite.com/cdf/dm/dm_concepts/dm_querying#reverse-direct-relations-targeting-lists-cant-be-traversed-using-the-graph-query-endpoint)).
  As the docs recommend, time series and files are read with `/search` and
  `containsAny: { property: ['cdf_cdm', '<View>/v1', 'assets'], values: [{ space, externalId }] }`.
- `CogniteAsset.equipment` and `.children` go through **single** direct
  relations (`CogniteEquipment.asset`, `CogniteAsset.parent`); they're read
  with `/search` and an `equals` filter.
- Activities use `/list` with the same `containsAny` filter, because
  newest-first paging needs a sort *and* a cursor: `/search` has no cursor,
  and `/query` can't combine a cursor with a custom sort unless a cursorable
  index backs it
  ([docs](https://docs.cognite.com/cdf/dm/dm_concepts/dm_querying#pagination)).
- Datapoints are read from the datapoints API by the time series'
  `instanceId`
  ([docs](https://docs.cognite.com/api-reference/concepts/20230101/time-series-data#identify-time-series)).
  File previews get a download link from the Files API by `instanceId`.
- The activity count uses `/aggregate` (`count` on `externalId`) with the
  same `containsAny` filter; "possibly related" documents use `/search` with
  a text query on `name` and `description`.
- Every request goes through the shared scheduler in
  `src/lib/requestScheduler.ts` (FR-019).

### New views

None. v1 reads only Core Data Model views and needs no new views or
containers.

### Spaces

- `cdf_cdm`: the system space holding the CogniteCore views (schema only).
- Instance spaces: the app reads instances from whichever instance spaces the
  project's assets live in. It doesn't hardcode a space; it carries `space`
  with every instance ID it uses.

### Grounding check

Verified on 2026-11-27 through the Cognite MCP server (`sandbox-ltts-dev`)
and Cognite docs:

- Every view, property, type and relation named above exists in
  `cdf_cdm` `v1` as listed (via `get_view_schema`).
- Instance counts in `sandbox-ltts-dev`: 1,138 assets, 1,095 equipment,
  367 time series, 14,464 activities, 38 files. `CogniteSourceSystem`: 0.
  (An `exists` filter on `assets` also matches empty lists, so it can't be
  used to count linked instances.)
- The app's exact query shapes were run against live CDF on 2026-11-27 for
  asset `qs_springfield_instances/ast_346066`: `containsAny` on `assets`
  returned 35 time series, 481 activities (sorted by `startTime`
  descending, paged at 25) and 0 files; `equals` on `CogniteEquipment.asset`
  returned 1 equipment; `equals` on `parent` returned 61 children; asset
  search over name/description/tags/aliases returned matches with parents.
  `path` includes the asset itself as its last element.
- **Not verified:** instance data in `publicdatacdm`, the deploy target in
  `app.json`. The MCP server isn't configured for that project. The schema
  holds there too, because `cdf_cdm` is the same system model in every
  project.
