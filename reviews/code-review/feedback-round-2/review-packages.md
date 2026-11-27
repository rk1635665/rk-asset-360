# Package audit: My Asset 360

Round 2 · Commands: `npm outdated --json`, `npm audit --json` (repo root, 2026-11-27, commit `dc313be`). Lockfile: `package-lock.json` present and committed. Deprecation spot-checks on flagged packages: none deprecated.

Install scripts not yet covered by `allowScripts`: `esbuild@0.28.2` (via Vite). The round-1 `canvas` install script is gone: `react-pdf` 10 / `pdfjs-dist` 5 no longer pull it in.

### Dependencies

Packages absent from `npm outdated` are current at their range. Only flagged or notable packages are listed.

| Package | Used version | Latest | Deprecated | CVEs | Health |
| ------- | ------------ | ------ | ---------- | ---- | ------ |
| `react-pdf` (dep) | 10.5.0 | 11.1.0 | No | — | Warn — 1 major behind; 11.x requires React 19, blocked by `@cognite/aura`'s `react ^18.3.1` peer (plan in `README.md` › Dependency notes) |
| `react` / `react-dom` (dep) | 18.3.1 | 19.3.1 | No | — | Warn — 1 major behind; same Aura peer constraint (documented) |
| `@cognite/app-sdk` (dep) | 0.9.0 | 0.11.51080 | No | — | Warn — 0.11.x peers on exactly `vite@8.2.4`; the Flows template pins `vite <8` (documented) |
| `@cognite/aura` (dep) | 1.51086.0 | 1.51330.0 (held by `.npmrc` `min-release-age=1`) | No | low (transitive) | Pass |
| `@cognite/sdk`, `@tanstack/react-query`, `recharts`, `zod`, `clsx`, `tailwind-merge`, `@tabler/icons-react` (dep) | current | current | No | — | Pass |
| `happy-dom` (dev) | 21.0.4 | 21.0.4 | No | — | Pass (high CVE fixed) |
| `vitest`, `@vitest/coverage-v8`, `@vitest/ui` (dev) | 4.1.12 | 5.x | No | — | Pass (moderate CVEs fixed; 5.x is a dev-only major) |
| `typescript`, `vite`, `eslint`, `@eslint/js`, `@types/react*`, `@vitejs/plugin-react`, `@testing-library/jest-dom` (dev) | template pins | newer majors | No | — | Dev only, pinned by the Flows template |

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
| `@cognite/aura` (direct) | Low | Inherited; `npm audit`'s suggested fix is a downgrade to 0.3.5, which isn't viable | — | — |

### Health summary

**Warn**: no critical, high or moderate CVEs; three production dependencies one step behind, each blocked by a peer constraint with a documented plan. → criterion 1.3 scores 4.
