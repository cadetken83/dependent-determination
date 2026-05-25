---
title: "Can someone claim me?" — Independence Check
type: AFK
labels: needs-triage
---

## What to build

Build the complete Independence Check wizard end-to-end. This is a two-phase flow (per ADR 0002): Phase 1 runs self-screening questions that can disqualify globally without knowing who the potential claimer is; Phase 2 runs the full QC/QR evaluation for a specific claimer, reusing the engine from Dependent Determination with subject=self framing throughout.

Phase 1 questions are ordered strongest-disqualifier-first: support percentage (did you provide more than half your own support?), gross income (above threshold?), living situation. An early-exit result — "you cannot be claimed as a dependent by anyone" — is shown immediately if any Phase 1 question disqualifies. Phase 2 is only reached if Phase 1 does not disqualify.

In Phase 2, the user describes a specific potential claimer. The same QC/QR engine runs with the app user as Subject. One claimer per session; if the user has multiple potential claimers they are advised to restart.

MFJ advisory: if the user indicates they filed Married Filing Jointly, the app advises running the tool twice — once per spouse.

All question framing uses subject=self language throughout (e.g., "Did you live with this person?" not "Did the Subject live with the Taxpayer?").

## Acceptance criteria

- [ ] User can complete a full Independence Check session from AppSelector to results screen
- [ ] Phase 1 early exit works for each disqualifying condition (support %, gross income, living situation) — correct early-exit result shown without entering Phase 2
- [ ] Phase 2 runs the full QC/QR rule tree using the same engine as Dependent Determination
- [ ] All question text uses subject=self framing throughout Phase 2
- [ ] MFJ advisory is shown when the user indicates they filed Married Filing Jointly
- [ ] One-claimer-per-session advisory shown on results screen
- [ ] Results screen explanation matches the same quality and structure as Dependent Determination results
- [ ] `npx tsc -b` passes

## Blocked by

- #02 "Can I claim someone?" — Dependent Determination (engine must exist)
