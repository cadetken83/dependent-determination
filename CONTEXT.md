# Dependent Determinator

A tax planning tool that helps users evaluate IRS dependency rules and support contribution percentages. Two distinct engines power the app: a dependency determiner (QC/QR rule tree) and a support calculator (who paid what %).

## Language

**Dependent**:
A person who qualifies to be claimed on another person's tax return under IRS rules.
_Avoid_: Claimee, beneficiary

**Taxpayer**:
The person evaluating whether they can claim a dependent (the app user in the Dependent Determination flow).
_Avoid_: User, claimer, filer

**Subject**:
The person whose dependency status is being evaluated.
_Avoid_: Dependent (until status is confirmed), person, claimee

**Qualifying Child (QC)**:
An IRS status for a Subject who meets the relationship, age, residency, support, and joint-return tests relative to the Taxpayer.
_Avoid_: Child dependent, qualifying dependent

**Qualifying Relative (QR)**:
An IRS status for a Subject who meets the relationship-or-household, gross income, support, and joint-return tests relative to the Taxpayer.
_Avoid_: Relative dependent

**Support**:
The total financial contributions toward a Subject's living expenses in a tax year (housing, food, medical, education, etc.).
_Avoid_: Payments, contributions, expenses

**Support Test**:
The IRS rule checking whether the Subject provided more than half of their own support (QC path) or whether the Taxpayer provided more than half of the Subject's total support (QR path).
_Avoid_: Support check, support threshold

**Payer**:
Any individual or entity that contributed to a Subject's Support in a given tax year.
_Avoid_: Contributor, supporter

**Multiple Support Agreement**:
An IRS provision allowing multiple Payers who together provide >50% of Support to designate one among them as the claimant, even if no single Payer meets the 50% threshold alone.
_Avoid_: ME (internal code abbreviation), multi-party support

## Flows

**Dependent Determination**:
The wizard flow where a Taxpayer evaluates whether a Subject qualifies as their Qualifying Child or Qualifying Relative.

**Independence Check**:
The wizard flow where the app user evaluates whether *they themselves* can be claimed as a dependent by someone else. Uses identical engine logic to Dependent Determination but with subject=self framing throughout.
_Avoid_: Self-determination, reverse lookup

**Support Calculator**:
A tool that computes each Payer's percentage of a Subject's total Support. Surfaced as a standalone entry point AND as a conditional sub-tool within Dependent Determination and Independence Check when the user does not already know the answer to the Support Test.
_Avoid_: Support tool, calculator

## Relationships

- A **Subject** may qualify as a **Qualifying Child** or **Qualifying Relative** — these are evaluated in order (QC first, then QR if QC fails)
- A **Taxpayer** claims one **Subject** per Dependent Determination session
- **Support** is contributed by one or more **Payers**; the **Subject** themselves may be a Payer of their own Support
- The **Support Calculator** produces a percentage for each **Payer** that feeds back into the **Support Test** result
- The **Independence Check** uses the same engine as **Dependent Determination** with the app user as both Taxpayer perspective and Subject

## App entry points (AppSelector)

Three flows, presented as plain-language questions:
- **"Can I claim someone?"** — Dependent Determination
- **"Can someone claim me?"** — Independence Check
- **"Who provided support?"** — Support Calculator (standalone)

## Target user

The app serves both DIY filers and tax professionals. Plain language is the primary voice; IRS terminology appears as secondary labels (e.g., "Does this person live with you? *(Residency Test)*"). Results use both plain-language explanations and precise IRS test names.

## Independence Check structure

Two-phase flow:

1. **Self-screening phase**: Globally disqualifying questions asked first (support %, gross income, living situation). If any disqualify, result is "you cannot be claimed as a dependent by anyone" — no specific claimer needed.
2. **Claimer-specific phase**: Only reached if Phase 1 does not disqualify. User describes a specific potential claimer; full QC/QR tree runs for that person. One claimer per session; user can restart for additional claimers.

MFJ note: If user indicates they filed Married Filing Jointly, the app recommends running the tool twice — once per spouse.

## Design principles

- **Determination, not advice**: The app explains *why* a determination was reached using plain-language IRS rule explanations. It does not coach users toward a desired outcome or suggest how to change their situation.
- **Contextual clarification at question time**: Every IRS question with a non-obvious definition gets an opt-in "what does this mean?" path, surfaced proximate to the question. Examples: "full-time student" definition, temporary absences for residency, permanently and totally disabled criteria, citizenship/residency rules for non-US citizens. This is a systemic feature of the wizard, not a one-off for specific questions.
- **QC auto-flows to QR**: A failed QC determination immediately continues to QR evaluation without prompting the user.
- **Support result shows full picture**: The primary callout is the Taxpayer's own support percentage (pass/fail against threshold), backed by a full Payer breakdown chart so users can verify the overall picture makes sense.

## Support question phasing

**MVP**: Tiered affirmation for clear cases ("I provide all / most / we share / they support themselves"), with two-number entry (your contribution vs. others' total) for uncertain cases. App calculates the percentage.

**Post-MVP**: Full structured Support Calculator with IRS Worksheet 2 category-by-category input (housing at fair market value, food, medical, education, transportation, etc.).

The surrounding wizard flow is designed so the full calculator slots in post-MVP without structural changes.

## Open questions

- **IRS tiebreaker rules**: Deferred post-MVP. When two people both meet QC requirements for the same child, the app notes that tiebreaker rules exist and refers to a tax professional.
- **Tax year lookup table**: Must cover current year plus at least 3 prior years to support amended returns. Gross income limit and other inflation-adjusted thresholds are keyed by tax year.
- **N-person session tracking**: Nice-to-have post-MVP. Evaluating multiple Subjects in one session with side-by-side results (e.g., evaluating three adult children as potential QR dependents). Deferred — requires UX work on top of a working determination engine.

## Resolved

- **Proactive support offer**: Dropped. Originally considered for divorced-parent and multi-sibling elderly-care scenarios, but these are already handled by the Form 8332 residency branch and the "we share it" tiered affirmation path (→ two-number entry → MSA advisory). No gap remains that a proactive offer would fill.
- **Session persistence**: Stateless for MVP. Sessions are short enough that re-entry is not a burden. Persistence with clear/reset deferred post-MVP.

## QC/QR interaction and competing claimers

The app evaluates from a single user's perspective (the current user, or the user + spouse in MFJ). It does not adjudicate between competing claimers.

When QC = No and QR = Yes, the results screen conditionally shows a callout:
- **Show callout if** QC failed for a reason other than age (residency, relationship, support) — the Subject could theoretically still be someone else's QC. Callout: "This person may qualify as a Qualifying Child on another person's return. If you believe this is the case, consult a tax professional or discuss with the other potential claimer."
- **No callout if** QC failed because the Subject is over 19, not a full-time student, and not disabled — they cannot be a QC for anyone.

## Flagged ambiguities

- "ME" appeared in code as an abbreviation — resolved: refers to the **"Can someone claim me?" independence check flow**, not Multiple Support Agreement
- "Support Calculator" is both a standalone flow and a sub-tool — resolved: it is both, with the standalone entry point in AppSelector and conditional trigger within other flows
