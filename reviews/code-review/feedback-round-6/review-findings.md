# Findings: My Asset 360 — round 6

Reviewed: working tree on `feat/asset-360`, HEAD `85ffc7470300821c0c62682be8b253ec2b9ebd0b` plus uncommitted work. No code changes since round 5; this round records the builder's browser walk in Fusion (round-5 N1). Checks pulled fresh from `cognitedata/builder-skills` (`flows-review-checks`, `code-quality`) with `npx @cognite/cli@latest apps skills pull`; same content as round 5.

## Config inspected

- Coverage config file(s): `vitest.config.ts` (`coverage.include: ['src/**/*.{ts,tsx}']`, `coverage.exclude: ['**/*.test.{ts,tsx}', '**/*.spec.{ts,tsx}', '**/*.d.ts', 'src/main.tsx']`, thresholds lines/statements/functions 80, branches 75).
- Production paths excluded from coverage: **none**.
- Tests excluded from the test run: **none** (`test.exclude` adds only `.claude/**`, `.agents/**`).

## Searches

Re-run; results identical to round 5 (`feedback-round-5/review-findings.md` › Searches): no TODOs, `any`, `as unknown as`, console calls, eslint-disable, inline styles, hex colours, unused files or components over 150 lines; every `useEffect` cleans up; all `useQuery` calls in `src/viewmodels`; 2 commented `vi.mock` calls (pdf.js); no CDF Raw; `npm run lint` and `npx tsc --noEmit` exit 0; 0 `aura/no-overriding-styles` warnings.

## Round 5 items, re-checked

| Round 5 | Status |
| ------- | ------ |
| N1 Walk the round-4/5 changes in Fusion | **Closed** — the builder walked the app in Fusion and confirmed the `/`, `[` and `]` shortcuts work, and closed the item (search dismissal, dialogs, dark mode, contrast). |
| N2 Majors blocked by peers | **Accepted by the builder, left open** — React 19 / react-pdf 11 / app-sdk 0.11 / react-table 9 still blocked by peer constraints (documented in `README.md`). No in-range updates pending. |
| N4 Custom row button | **Accepted by the builder, left open** — re-checked the installed Aura (1.51410): `Item` still renders a plain `li` with no clickable/`render` variant, so `RowButton` stays. |

## New observations

None.

## Must / should / nice

### Must fix

None.

### Should fix

None.

### Nice to fix

- [ ] **N2** — Majors blocked by peers: `react`/`react-dom` 19, `react-pdf` 11, `@cognite/app-sdk` 0.11, `@tanstack/react-table` 9 — `package.json`, plan in `README.md` — 1.3
- [ ] **N4** — Custom `RowButton`; replace if Aura adds a row-action primitive — `src/components/RowButton.tsx:9` — 3.1
