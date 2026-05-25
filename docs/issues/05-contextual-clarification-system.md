---
title: Contextual clarification system ("What does this mean?")
type: AFK
labels: needs-triage
---

## What to build

Add a systemic "What does this mean?" opt-in clarification path to every non-obvious IRS question across all three flows. This is a UI pattern, not a one-off feature: every question with a non-obvious IRS definition gets an inline expand/reveal mechanism proximate to the question itself.

Clarifications to implement at minimum (from CONTEXT.md):

- **Full-time student** — IRS definition (enrolled full-time for at least 5 months in the tax year at a school with a regular teaching staff, course of study, and enrolled student body)
- **Temporary absences** — what counts as living with the Taxpayer for residency purposes (school, vacation, military service, medical care, detention)
- **Permanently and totally disabled** — IRS definition (cannot engage in any substantial gainful activity due to a physical or mental condition, with a physician's certification)
- **Citizenship / residency rules for non-US citizens** — who qualifies (US citizen, US national, US resident alien, or resident of Canada or Mexico)

The clarification mechanism should be consistent across all flows and all questions. The design is opt-in: users who already know the answer are not forced to read definitions.

## Acceptance criteria

- [ ] Every non-obvious IRS question in Dependent Determination has a working "What does this mean?" clarification path
- [ ] Every non-obvious IRS question in Independence Check has a working clarification path (subject=self framing where applicable)
- [ ] The four minimum clarifications above are implemented with accurate IRS definitions
- [ ] Clarification mechanism is consistent in design and behavior across all flows
- [ ] Clarification is opt-in — not shown by default, revealed on user action
- [ ] Clarification is proximate to the question it explains (not a separate screen or modal)
- [ ] `npx tsc -b` passes

## Blocked by

- #02 "Can I claim someone?" — Dependent Determination
- #03 "Can someone claim me?" — Independence Check
- #04 "Who provided support?" — Standalone Support Calculator
