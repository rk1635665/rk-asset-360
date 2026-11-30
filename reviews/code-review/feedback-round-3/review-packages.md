# Package audit: My Asset 360

Round 3 · Commands: `npm outdated --json`, `npm audit --json` (repo root, 2026-11-30, working tree on HEAD `85ffc74`). Lockfile: `package-lock.json` present. Deprecation spot-check on the newly flagged `@tanstack/react-table@8.21.3`: not deprecated.

New since round 2: `@tanstack/react-table` 8.21.3 and `@tanstack/react-virtual` 3.14.28 (optional peers of `@cognite/aura/data-grid`, used by the activities and timeline tables; documented in `README.md` › Dependency notes).

Install scripts not yet covered by `allowScripts`: `esbuild@0.28.2` (via Vite) — unchanged.

### Dependencies

Packages absent from `npm outdated` are current at their range. Only flagged or notable packages are listed.

| Package | Used version | Latest | Deprecated | CVEs | Health |
| ------- | ------------ | ------ | ---------- | ---- | ------ |
| `react` / `react-dom` (dep) | 18.3.1 | 19.3.1 | No | — | Warn — 1 major behind; blocked by `@cognite/aura`'s `react ^18.3.1` peer (documented) |
| `react-pdf` (dep) | 10.5.0 | 11.1.0 | No | — | Warn — 11.x needs React 19 (documented) |
| `@cognite/app-sdk` (dep) | 0.9.0 | 0.11.51330 | No | — | Warn — 0.11.x peers on exactly `vite@8.2.4`; template pins `vite <8` (documented) |
| `@tanstack/react-table` (dep) | 8.21.3 | 9.3.1 | No | — | Warn — 1 major behind; `@cognite/aura` peer is `^8.7.4` (documented) |
| `@tanstack/react-virtual` (dep) | 3.14.28 | 3.14.28 | No | — | Pass |
| `@cognite/aura` (dep) | 1.51086.0 | 1.51410.0 (in range) | No | low (transitive) | Pass — in-range update available |
| `@cognite/sdk` (dep) | 10.20.0 | 10.22.0 (in range) | No | — | Pass — minor update available |
| `recharts` (dep) | 3.11.1 | 3.11.2 (in range) | No | — | Pass — patch available |
| `@tanstack/react-query`, `zod`, `clsx`, `tailwind-merge`, `@tabler/icons-react` (dep) | current | current | No | — | Pass |
| `vitest`, `@vitest/*`, `eslint`, `@eslint/js`, `typescript`, `vite`, `@vitejs/plugin-react`, `@types/react*`, `@testing-library/jest-dom` (dev) | template pins | newer majors | No | — | Dev only, pinned by the Flows template |

### Security audit

| Severity | Count |
| -------- | ----- |
| Critical | 0 |
| High | 0 |
| Moderate | 0 |
| Low | 8 |

#### Vulnerabilities

| Package | Severity | Title | Patched in | Advisory |
| ------- | -------- | ----- | ---------- | -------- |
| `katex` (transitive via `@cognite/aura`) | Low | Existing prototype pollution can bypass trust restrictions | — (Aura upgrade) | https://github.com/advisories/GHSA-238p-pmpm-9mq7 |
| `mermaid`, `rehype-katex`, `remark-math`, `micromark-extension-math`, `@streamdown/math`, `@streamdown/mermaid` (transitive via `@cognite/aura`) | Low | Inherited from the katex/mermaid ranges | — (Aura upgrade) | — |
| `@cognite/aura` (direct) | Low | Inherited; `npm audit`'s suggested fix is a downgrade, not viable | — | — |

### Health summary

**Warn**: no critical, high or moderate CVEs; four production dependencies one major behind, each blocked by a peer constraint with a documented plan; three in-range updates available. → criterion 1.3 scores 4.
