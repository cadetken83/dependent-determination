---
title: App scaffold + AppSelector
type: AFK
labels: needs-triage
---

## What to build

Initialize the project and build the entry screen. The user lands on AppSelector, picks a tax year, and chooses one of the three flows. No rule logic yet — this slice gets the app running and establishes the foundation every subsequent slice builds on.

Covers: Vite + React + TypeScript + Vitest setup (matching commands in CLAUDE.md), AppSelector screen with three plain-language entry points ("Can I claim someone?", "Can someone claim me?", "Who provided support?"), tax year selector with a lookup table keyed by year (current year + 3 prior years, inflation-adjusted thresholds — gross income limit at minimum), and a disclaimer component shown at app entry.

## Acceptance criteria

- [ ] `npm run dev`, `npm run build`, `npm test` all run without errors
- [ ] AppSelector renders with all three flow entry points
- [ ] Tax year selector is present and defaults to the current tax year
- [ ] Selecting a tax year and a flow navigates to a placeholder screen for that flow (stub is fine)
- [ ] Disclaimer is shown on the AppSelector screen
- [ ] Tax year lookup table covers current year + at least 3 prior years with at least the gross income threshold populated per year
- [ ] `npx tsc -b` passes (strict mode, no unused locals/parameters)

## Blocked by

None — can start immediately.
