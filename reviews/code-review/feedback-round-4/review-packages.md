# Package audit: My Asset 360

Round 4 · Commands: `npm outdated --json`, `npm audit --json` (repo root, 2026-11-30, working tree on HEAD `85ffc74`). Lockfile: `package-lock.json` present.

Changes since round 3: in-range updates `@cognite/aura` 1.51086 → 1.51410, `@cognite/sdk` 10.20 → 10.22, `recharts` 3.11.1 → 3.11.2; new dev dependencies `eslint-plugin-jsx-a11y` 6.10.2 and `axe-core` 4.14.1 (accessibility lint and tests).

Install scripts not yet covered by `allowScripts`: `esbuild@0.28.2` (via Vite) — unchanged.

### Dependencies

Packages absent from `npm outdated` are current at their range.

| Package | Used version | Latest | Deprecated | CVEs | Health |
| ------- | ------------ | ------ | ---------- | ---- | ------ |
| `react` / `react-dom` (dep) | 18.3.1 | 19.3.1 | No | — | Warn — 1 major behind; blocked by `@cognite/aura`'s `react ^18.3.1` peer (documented) |
| `react-pdf` (dep) | 10.5.0 | 11.1.0 | No | — | Warn — 11.x needs React 19 (documented) |
| `@cognite/app-sdk` (dep) | 0.9.0 | 0.11.51330 | No | — | Warn — 0.11.x peers on exactly `vite@8.2.4`; template pins `vite <8` (documented) |
| `@tanstack/react-table` (dep) | 8.21.3 | 9.3.1 | No | — | Warn — 1 major behind; Aura peer `^8.7.4` (documented) |
| `@cognite/aura` (dep) | 1.51410.0 | 1.51410.0 | No | low (transitive) | Pass |
| `@cognite/sdk` (dep) | 10.22.0 | 10.22.0 | No | — | Pass |
| `recharts` (dep) | 3.11.2 | 3.11.2 | No | — | Pass |
| `@tanstack/react-virtual`, `@tanstack/react-query`, `zod`, `clsx`, `tailwind-merge`, `@tabler/icons-react` (dep) | current | current | No | — | Pass |
| `eslint-plugin-jsx-a11y`, `axe-core` (dev) | 6.10.2, 4.14.1 | current | No | — | Pass |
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

**Warn**: no critical, high or moderate CVEs; four production dependencies one major behind, each blocked by a peer constraint with a documented plan; no in-range updates outstanding. → criterion 1.3 scores 4.
