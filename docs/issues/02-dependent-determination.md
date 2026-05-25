---
title: "Can I claim someone?" — Dependent Determination
type: AFK
labels: needs-triage
---

## What to build

Build the complete Dependent Determination wizard end-to-end. The Taxpayer answers questions about a Subject and receives a determination: Qualifying Child, Qualifying Relative, or neither — with a plain-language explanation of why.

Covers the full QC rule tree (relationship, age [all three branches: under 19, under 24 + full-time student, permanently and totally disabled], residency including the Form 8332 custodial-parent-release branch, support test, joint-return test), automatic continuation to QR when QC fails (no user prompt — per CONTEXT.md design principle), the full QR rule tree (named-relationship path and member-of-household path, gross income test, support test, joint-return test), and the MVP support question inline within the wizard (tiered affirmation for clear cases + two-number entry for uncertain cases — per ADR 0003 and ADR 0001).

Results screen shows: determination (QC / QR / neither), plain-language explanation of each test, the competing-claimer callout when QC failed for a non-age reason (per CONTEXT.md), and the Multiple Support Agreement advisory with Form 2120 explanation when applicable.

Engine (`src/engine/determiner.ts` and `src/engine/calculator.ts`) is built as part of this slice and tested in isolation with Vitest.

## Acceptance criteria

- [ ] User can complete a full Dependent Determination session from AppSelector to results screen
- [ ] QC relationship test covers all QC-eligible relationships (child, stepchild, foster child, sibling, step-sibling, half-sibling, descendants of any of these)
- [ ] QC age test correctly handles all three branches
- [ ] QC residency test includes the Form 8332 branch (noncustodial parent with signed release)
- [ ] A failed QC determination automatically continues to QR — no prompt shown to the user
- [ ] QR member-of-household path requires full tax year cohabitation
- [ ] MVP support question: tiered affirmation options map correctly to pass/fail; two-number entry calculates percentage and maps to pass/fail
- [ ] Results screen shows a plain-language explanation for the determination reached
- [ ] Competing-claimer callout appears when QC failed for residency, relationship, or support reasons — and is suppressed when QC failed solely because Subject is over 19, not a full-time student, and not disabled
- [ ] MSA advisory result shown (with Form 2120 explanation) when no single Payer meets the 50% threshold but the group collectively does
- [ ] `determineFinalResult()` has Vitest unit tests covering QC pass, QR pass, both fail, and MSA scenarios
- [ ] `npx tsc -b` passes

## Blocked by

- #01 App scaffold + AppSelector
