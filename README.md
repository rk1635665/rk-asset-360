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

## Code layout

| Folder | Holds |
| ------ | ----- |
| `src/domain/` | Pure types and helpers: instance refs, Zod parsing of DMS nodes, time ranges, trend summaries, file kinds |
| `src/services/` | Interface + class per CDF data source (`*Service.ts`), the shared `ServicesContext`, and DMS filter helpers |
| `src/viewmodels/` | Stateless `use*ViewModel` hooks; each panel has one and its own React Query key |
| `src/state/` | Host-synced view state (`syncInternalState` / `initialState`) |
| `src/host/` | Host capabilities (open external links), injected through context |
| `src/components/` | Aura-based views; `panels/` per data source, `preview/` for the document viewer |
| `src/lib/` | Small utilities: formatting, request scheduler, hooks |
| `src/__mocks__/` | Test factories and provider wrappers |

## Conventions

These follow this repo's [CLAUDE.md](CLAUDE.md). Where they differ from the generic `code-quality` skill, CLAUDE.md wins:

- **File names:** components are `PascalCase.tsx`, hooks are `useName.ts`, services are `NameService.ts`, other modules are `camelCase.ts`. CLAUDE.md's examples use this style, so we don't use kebab-case.
- **No barrel `index.ts` files.** Import from the defining module, as with Aura's per-component imports, to keep the module graph explicit.
- **Tests sit next to the module** as `<module>.test.ts(x)`.
- **Dependencies are injected** through React context (`ServicesContext`, `HostActionsContext`, `PdfRendererContext`, `ViewModelSettingsContext`). `vi.mock` is used only where a third-party library needs a real browser (pdf.js), and each use has a comment saying why.

## Dependency notes

| Package | Pinned at | Why | Plan |
| ------- | --------- | --- | ---- |
| `react`, `react-dom` | 18.x | `@cognite/aura` declares `react: ^18.3.1` as a peer | Move to React 19 when Aura supports it |
| `react-pdf` | 10.x | 11.x requires React 19 | Upgrade with React 19 |
| `@cognite/app-sdk` | 0.9.x | 0.11.x requires exactly `vite@8.2.4`, but the Flows template pins `vite <8` | Upgrade together with the template's Vite 8 move |
| `@cognite/aura` | 1.x | Low-severity advisories come in via its markdown/math stack (katex, mermaid); `npm audit`'s suggested fix is a downgrade to 0.3.5, which isn't viable | Take Aura updates as they ship (`.npmrc` holds new releases for a day: `min-release-age=1`) |
