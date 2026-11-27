# Package audit: My Asset 360

Commands: `npm outdated --json`, `npm audit --json` (run from repo root on 2026-11-27). Lockfile: `package-lock.json` present. Deprecation spot-checks (`npm view <pkg> deprecated`) on flagged packages: none deprecated.

Install scripts not yet covered by `allowScripts`: `canvas@3.2.3` (optional dependency of `pdfjs-dist`, via `react-pdf`) and `esbuild@0.28.2` (via Vite).

### Dependencies

Packages absent from `npm outdated` are current at their range. Only flagged or notable packages are listed.

| Package | Used version | Latest | Deprecated | CVEs | Health |
| ------- | ------------ | ------ | ---------- | ---- | ------ |
| `react-pdf` (dep) | 9.2.1 | 11.1.0 | No | — | **Fail** — 2 majors behind; pinned to `^9.1.1` by the `integrate-file-viewer` skill, no upgrade plan documented |
| `react` (dep) | 18.3.1 | 19.3.1 | No | — | Warn — 1 major behind |
| `react-dom` (dep) | 18.3.1 | 19.3.1 | No | — | Warn — 1 major behind |
| `@cognite/app-sdk` (dep) | 0.9.0 | 0.11.51080 | No | — | Warn — pre-1.0 minor (0.9 → 0.11) may be breaking |
| `@cognite/aura` (dep) | 1.51086.0 | (current) | No | low (transitive: katex, mermaid, remark/rehype-math, streamdown) | Pass — audit's suggested "fix" is a downgrade to 0.3.5; not applicable |
| `@cognite/sdk` (dep) | 10.20.0 | (current) | No | — | Pass |
| `@tanstack/react-query` (dep) | 5.108.4 | (current) | No | — | Pass |
| `recharts` (dep) | 3.11.x | (current) | No | — | Pass |
| `zod` (dep) | 4.6.7 | (current) | No | — | Pass |
| `happy-dom` (dev) | 20.14.6 | 21.0.4 | No | **high** | **Fail** — high CVE; fix in 21.0.4 (major) |
| `vitest` (dev) | 4.1.10 | 5.1.2 | No | moderate | Warn — fixed in 4.1.12 (patch) |
| `@vitest/coverage-v8`, `@vitest/ui` (dev) | 4.1.10 | 5.1.2 | No | moderate | Warn — move with `vitest` 4.1.12 |
| `typescript` (dev) | 5.9.3 | 7.0.2 | No | — | Dev only, 2 majors behind (not a `dependencies` flag) |
| `vite` (dev) | 7.3.8 | 8.4.0 | No | — | Dev only; constrained `<8` by the template |
| `eslint`, `@eslint/js` (dev) | 9.39.4 | 10.x | No | — | Dev only; pinned by the template |
| `@testing-library/jest-dom`, `@types/react*`, `@vitejs/plugin-react` (dev) | — | newer majors | No | — | Dev only |

### Security audit

| Severity | Count |
| -------- | ----- |
| Critical | 0 |
| High | 1 |
| Moderate | 4 |
| Low | 8 |

#### Vulnerabilities

| Package | Severity | Title | Patched in | Advisory |
| ------- | -------- | ----- | ---------- | -------- |
| `happy-dom` (direct, dev) | High | Incomplete fix for CVE-2026-33943: unsanitized import alias leads to host code execution | 21.0.4 | https://github.com/advisories/GHSA-834v-8h66-3h79 |
| `happy-dom` (direct, dev) | High | SSRF via iframe and link stylesheet when parsing untrusted HTML | 21.0.4 | https://github.com/advisories/GHSA-c8p4-j97h-3vg8 |
| `vitest` (direct, dev) | Moderate | Path traversal / arbitrary file read via `@vitest/mocker` redirect mock | 4.1.12 | https://github.com/advisories/GHSA-82fw-gwwq-j7x9 |
| `@vitest/mocker` (transitive, dev) | Moderate | Code injection via unauthenticated manual mock registration | 4.1.12 (via vitest) | https://github.com/advisories/GHSA-qxg6-89mg-rqv8 |
| `@vitest/coverage-v8`, `@vitest/ui` (direct, dev) | Moderate | Inherited from `vitest` range | 4.1.12 (via vitest) | — |
| `katex` (transitive via `@cognite/aura`) | Low | Existing prototype pollution can bypass trust restrictions | — (Aura upgrade) | https://github.com/advisories/GHSA-238p-pmpm-9mq7 |
| `mermaid`, `rehype-katex`, `remark-math`, `micromark-extension-math`, `@streamdown/math`, `@streamdown/mermaid` (transitive via `@cognite/aura`) | Low | Inherited from katex/mermaid ranges | — (Aura upgrade) | — |

### Health summary

**Fail**: one high CVE (`happy-dom`, dev/test only) and one production dependency two majors behind (`react-pdf`, pinned by the vendored file viewer). → criterion 1.3 scores 2, Must Fix M3.
