---
title: "Who provided support?" — Standalone Support Calculator
type: AFK
labels: needs-triage
---

## What to build

Build the standalone Support Calculator flow end-to-end. The user adds Payers (including the Subject themselves as a potential Payer), enters each Payer's contribution amount, and sees a breakdown of each Payer's percentage of total Support — visualized as a chart.

This is the standalone entry point from AppSelector. The underlying calculator engine (`src/engine/calculator.ts`) may already exist from slice #02; if so, this slice wires it to the standalone UI. If #02 has not shipped yet, the engine is built here.

MVP input model: each Payer has a name and a dollar amount. No IRS Worksheet 2 category breakdown for MVP (deferred post-MVP per ADR 0003). The Subject themselves appears as a Payer option.

Results show each Payer's percentage of total Support and a visual breakdown chart (Recharts pie or bar). Disclaimer shown on results screen.

## Acceptance criteria

- [ ] User can reach the Support Calculator from AppSelector
- [ ] User can add, edit, and remove Payers with names and dollar amounts
- [ ] Subject is available as a Payer ("themselves")
- [ ] Results screen shows each Payer's percentage of total Support, calculated correctly
- [ ] Breakdown chart (Recharts) renders with correct proportions for each Payer
- [ ] Disclaimer shown on results screen
- [ ] Edge case: single Payer covering 100% renders correctly
- [ ] Edge case: total of $0 is handled gracefully (no division by zero)
- [ ] `npx tsc -b` passes

## Blocked by

- #01 App scaffold + AppSelector
