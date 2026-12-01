# My Asset 360

A Flows custom app for Cognite Data Fusion. A reliability engineer finds an asset flagged in a shift report and sees its sensor trends, maintenance activities, equipment and documents in one place, read from the Cognite Core Data Model (`cdf_cdm`).

- Product spec: [SPEC.md](SPEC.md)
- App brief: [App-Brief.md](App-Brief.md)
- Code review rounds: [reviews/code-review/](reviews/code-review/)

## Run it

```bash
npm install
npm run dev          # https://localhost:3001, open it inside Fusion
npm test             # Vitest
npm run test:coverage
npm run lint
npm run build        # tsc + vite build
```

Local HTTPS needs `mkcert`; see [Trust the local HTTPS certificate](https://docs.cognite.com/cdf/flows/guides/local-https).

## Deploy and certify

Commands from the Cognite Flows Builder Certification course. Run them from the repo root.

### One-time setup per machine

```bash
npx @cognite/cli@latest keys generate     # creates your signing key (kid, email, expiry); the private key never leaves your machine
```

The CLI prints a pre-filled Zendesk request that registers your public key. Open it in a browser. Never commit or share the private key.

### Checks before you ship

```bash
npm update @cognite/aura                  # keep Aura components current
npm run lint && npm test && npm run build
```

Then run the review skills in Claude Code, in this order: `/flows-code-review`, `/flows-design-review`. Commit the reports in `reviews/`.

### Deploy a draft, sign, publish, verify

Four commands, in this order, every time.

```bash
npx @cognite/cli@latest apps deploy --interactive   # builds, uploads as a mutable DRAFT, saves the bundle to .cognite-bundles/
npx @cognite/cli@latest apps sign                   # signs the exact bundle bytes, writes .dev.sig
npx @cognite/cli@latest apps publish .              # DRAFT -> PUBLISHED (immutable)
npx @cognite/cli@latest apps status .               # confirms the signature is VALID
```

If you rebuild, repeat `apps deploy`, `apps sign` and `apps publish` in that order: the signature is bound to the exact bundle bytes. `npm run deploy` does the same for CI and runs `tsc && vite build`, not the tests.

### Submit for certification

Needed for production projects.

```bash
npx @cognite/cli@latest apps build        # writes .cognite-bundles/<externalId>-<version>.zip
npx @cognite/cli@latest apps submit       # zips the committed repo into dist/submit/ and prints the Zendesk link
```

`apps submit` packages `git archive HEAD`, so commit everything first. Attach the files in `dist/submit/` (source archive, bundle, screen recording) to the Zendesk ticket. When the certifier returns the `.cert.sig` file, save it in `.cognite-bundles/` and run `apps deploy --skip-build -d <project>` then `apps publish -d <project>`. Use `apps activate` to make a published version the live build on the Custom apps page.

## Code layout

| Folder | Holds |
| ------ | ----- |
| `src/domain/` | Pure types and helpers: instance refs, Zod parsing of DMS nodes, time ranges, trend summaries, file kinds |
| `src/services/` | Interface + class per CDF data source (`*Service.ts`), the shared `ServicesContext`, and DMS filter helpers |
| `src/viewmodels/` | Stateless `use*ViewModel` hooks; each panel has one and its own React Query key |
| `src/state/` | Host-synced view state (`syncInternalState` / `initialState`) |
| `src/host/` | Host capabilities (open external links, Atlas), injected through context |
| `src/theme/` | Light/dark theme provider with an injected browser environment |
| `src/components/` | Aura-based views; `panels/` per data source, `preview/` for the document viewer |
| `src/lib/` | Small utilities: formatting, request scheduler, hooks |
| `src/__mocks__/` | Test factories and provider wrappers |

## Conventions

These follow this repo's [CLAUDE.md](CLAUDE.md). Where they differ from the generic `code-quality` skill, CLAUDE.md wins:

- **File names:** components are `PascalCase.tsx`, hooks are `useName.ts`, services are `NameService.ts`, other modules are `camelCase.ts`. CLAUDE.md's examples use this style, so we don't use kebab-case.
- **No barrel `index.ts` files.** Import from the defining module, as with Aura's per-component imports, to keep the module graph explicit.
- **Tests sit next to the module** as `<module>.test.ts(x)`. A panel's view parts (for example `TrendsSummary.tsx`, `ActivitiesTable.tsx`, `HierarchyDetail.tsx`) are presentational and are tested through their panel's test file; parts with their own logic (`TrendStats`, `PanelBody`, `hierarchyText`, …) have their own.
- **Components stay under 150 lines.** Each panel is a thin shell (`*Panel.tsx`) over a card view and a dialog (detail) view in separate files.
- **Accessibility:** `eslint-plugin-jsx-a11y` (recommended rules) runs with lint, and `src/a11y.test.tsx` scans the start page, the overview and an open dialog with axe-core (WCAG 2.1 A/AA). Colour contrast can't be measured in happy-dom; check it in a browser.
- **Keyboard shortcuts:** `/` focuses the search; `[` and `]` go back and forward between assets. They never fire while typing in a field, with a modifier key, or while a pop-up is open.
- **Dependencies are injected** through React context (`ServicesContext`, `HostActionsContext`, `PdfRendererContext`, `ViewModelSettingsContext`). `vi.mock` is used only where a third-party library needs a real browser (pdf.js), and each use has a comment saying why.

## Dependency notes

| Package | Pinned at | Why | Plan |
| ------- | --------- | --- | ---- |
| `react`, `react-dom` | 18.x | `@cognite/aura` declares `react: ^18.3.1` as a peer | Move to React 19 when Aura supports it |
| `react-pdf` | 10.x | 11.x requires React 19 | Upgrade with React 19 |
| `@cognite/app-sdk` | 0.9.x | 0.11.x requires exactly `vite@8.2.4`, but the Flows template pins `vite <8` | Upgrade together with the template's Vite 8 move |
| `@tanstack/react-table`, `@tanstack/react-virtual` | 8.x, 3.x | Optional peers of `@cognite/aura/data-grid` (activities and timeline tables); Aura's peer range is `^8.7.4`, so react-table 9 is blocked | Move to 9 when Aura's peer allows it |
| `@cognite/aura` | 1.x | Low-severity advisories come in via its markdown/math stack (katex, mermaid); `npm audit`'s suggested fix is a downgrade to 0.3.5, which isn't viable | Take Aura updates as they ship (`.npmrc` holds new releases for a day: `min-release-age=1`) |
