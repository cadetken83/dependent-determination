Status: needs-triage

# Dependent Determinator — MVP PRD

## Problem Statement

Determining whether a person qualifies as a dependent on a U.S. tax return is surprisingly complex. The IRS rules in Publication 501 span multiple tests (relationship, age, residency, support, joint return, citizenship), two qualification paths (Qualifying Child and Qualifying Relative), and a set of special-case rules (Form 8332, Multiple Support Agreements) that most filers don't know exist. The consequence is that taxpayers either miss valid dependent claims, file incorrect returns, or pay a tax professional to answer a question that has a deterministic rule-based answer. There is no accessible, accurate, plain-language tool that walks a person through this decision tree end-to-end.

## Solution

A React + TypeScript wizard-style web app with three entry points:

1. **"Can I claim someone?"** — Dependent Determination. Walks the Taxpayer through the IRS QC and QR rule trees to produce a clear determination with plain-language explanations of each test result.
2. **"Can someone claim me?"** — Independence Check. Helps the user determine whether they themselves can be claimed as a dependent. Uses a two-phase structure: a self-screening phase (globally disqualifying questions) followed, if needed, by a claimer-specific QC/QR evaluation.
3. **"Who provided support?"** — Support Calculator. Computes each Payer's share of a Subject's total support. Available as a standalone entry point and triggered inline within the other two flows when the user cannot answer the support question directly.

The app selects a tax year globally at entry (supporting current and prior years for amended returns), applies IRS rules correctly for that year, and presents results as a structured verdict — test-by-test, in plain language with IRS terminology as secondary labels. It does not give tax advice or coach users toward a desired outcome.

## User Stories

### App Entry & Tax Year

1. As a Taxpayer, I want to choose between three clearly labeled entry points, so that I immediately know which tool applies to my situation.
2. As a Taxpayer, I want to select the tax year before starting any flow, so that all IRS thresholds applied reflect the year I am filing for.
3. As a Taxpayer filing an amended return, I want to select a prior tax year (up to 3 years back), so that the determination uses the correct rules and limits for that year.
4. As a Taxpayer, I want to see a plain-language disclaimer before I begin, so that I understand this tool applies IRS rules to what I enter and is not a substitute for professional tax advice.
5. As a Taxpayer, I want to see the same disclaimer on the results screen, so that I am reminded not to treat the determination as legal or tax advice before filing.

### Pre-Flight Eligibility Checks

6. As a Taxpayer, I want the wizard to check early whether the Subject filed a joint return with a spouse this tax year, so that an immediate disqualifier is caught before running the full QC/QR tree.
7. As a Taxpayer, I want the wizard to check early whether the Subject is a U.S. citizen, U.S. national, U.S. resident alien, or a resident of Canada or Mexico, so that ineligible subjects are identified before the full evaluation.
8. As a Taxpayer, I want contextual clarification available on the citizenship/residency question, so that I can understand how the IRS treats non-citizens and partial-year residents before answering.
9. As a Taxpayer using the "Can I claim someone?" flow, I want the wizard to ask whether the Subject is already being claimed as a Qualifying Child on another person's return, so that I understand the QR path may be blocked.

### Qualifying Child (QC) Path

10. As a Taxpayer, I want the wizard to evaluate the QC relationship test first, so that ineligible relationships are identified immediately.
11. As a Taxpayer, I want the wizard to evaluate all three branches of the QC age test (under 19 / under 24 and a full-time student / permanently and totally disabled at any age), so that I don't incorrectly fail a Subject who qualifies under the disability branch.
12. As a Taxpayer, I want contextual clarification available on "full-time student," so that I understand the IRS definition before answering.
13. As a Taxpayer, I want contextual clarification available on "permanently and totally disabled," so that I understand what qualifies before answering.
14. As a Taxpayer, I want the wizard to evaluate the QC residency test, so that I know whether the Subject lived with me for more than half the year.
15. As a Taxpayer, I want contextual clarification available on the residency test, so that I understand that temporary absences (vacations, school, medical care) do not break residency continuity.
16. As a Taxpayer who is the non-custodial parent in a divorce, I want the wizard to ask whether I have a signed Form 8332 from the custodial parent, so that I am correctly treated as meeting the residency test if I do.
17. As a Taxpayer, I want contextual clarification available on Form 8332, so that I understand what this form is before answering.
18. As a Taxpayer, I want the wizard to evaluate the QC support test (did the Subject provide more than half of their own support?), so that self-supporting subjects are correctly disqualified.
19. As a Taxpayer who knows the answer to the support question, I want to answer it directly with a tiered affirmation, so that I am not forced through a detailed calculation I don't need.
20. As a Taxpayer who is unsure about the support amounts, I want to trigger an inline support calculation by selecting "I'm not sure," so that the wizard helps me determine the answer without leaving the current flow.

### Qualifying Relative (QR) Path

21. As a Taxpayer, I want QR evaluation to begin automatically when QC fails, so that I don't have to manually choose to continue.
22. As a Taxpayer, I want the wizard to evaluate the QR relationship test, including both the named-relationship branch and the member-of-household branch, so that unrelated people who live with me full-time are correctly evaluated.
23. As a Taxpayer, I want contextual clarification available on "member of household," so that I understand the full-year cohabitation requirement and the legal relationship restriction.
24. As a Taxpayer, I want the wizard to evaluate the QR gross income test using the correct limit for my selected tax year, so that the determination reflects the right inflation-adjusted threshold.
25. As a Taxpayer, I want contextual clarification available on the gross income test, so that I understand what types of income count toward the limit.
26. As a Taxpayer, I want the wizard to evaluate the QR support test (did I provide more than half of the Subject's total support?), so that I know whether I meet the primary-provider threshold.
27. As a Taxpayer whose QR determination is Yes but whose QC determination was No for a non-age reason, I want the results screen to note that the Subject could potentially be a Qualifying Child on another person's return, so that I am aware of a possible competing claim.

### Independence Check Flow

28. As a user evaluating my own dependency status, I want to start with globally disqualifying questions (my support percentage, my gross income, my living situation), so that I can get a fast answer without identifying a specific potential claimer.
29. As a user who is self-supporting, I want the app to tell me immediately that I cannot be claimed as a dependent by anyone, so that I don't need to go through the full QC/QR tree.
30. As a user who is not disqualified by self-screening, I want to describe a specific person who might claim me and run the full QC/QR evaluation from their perspective, so that I know whether that person's claim would succeed.
31. As a user who filed Married Filing Jointly, I want the app to recommend running the tool once for each spouse rather than trying to evaluate both in one session, so that each evaluation is clean and person-specific.
32. As a user in the Independence Check flow, I want the support question and all other questions rephrased from my perspective (e.g., "Did you provide more than half of your own support?"), so that the questions are natural and unambiguous.

### Support Calculator (Inline and Standalone)

33. As a Taxpayer who selects "we share it" or "I'm not sure" on the support question, I want the wizard to collect my contribution amount and the total from all other sources, so that the app can compute the percentage accurately.
34. As a Taxpayer using the inline support calculation, I want the calculator to evaluate my percentage against the correct threshold for my path (QC: did Subject provide >50%? / QR: did I provide >50%?), so that the result feeds correctly back into the determination.
35. As a standalone Support Calculator user, I want to enter multiple Payers with their contribution amounts, so that I can see each person's share of total support.
36. As a standalone Support Calculator user, I want to see a chart showing each Payer's share of total support, so that I can visually verify the picture makes sense and catch any amounts I may have missed.
37. As a standalone Support Calculator user, I want the result to clearly call out my own support percentage as the primary figure, so that I immediately see whether I meet the 50% threshold.
38. As a Taxpayer where no single Payer provides more than 50% of support, I want the app to identify this as a potential Multiple Support Agreement situation and explain what Form 2120 requires, so that I know my next steps without the app attempting to execute the MSA on my behalf.

### Results Screen

39. As a Taxpayer, I want a clear verdict at the top of the results screen (QC / QR / neither), so that I know the outcome immediately without reading through the details.
40. As a Taxpayer, I want a test-by-test breakdown showing which tests passed and which failed, so that I understand exactly why the determination was reached.
41. As a Taxpayer whose Subject failed a test, I want a plain-language explanation of what the test requires and why the Subject did not meet it, so that I can understand the determination without needing to read IRS publication text.
42. As a Taxpayer, I want IRS test names shown alongside plain-language descriptions (e.g., "Residency Test"), so that I can cross-reference with IRS Publication 501 if I want to verify the result.
43. As a Taxpayer, I want a closing line on the results screen pointing me to my tax preparer or tax software, so that I know what to do next with the determination.
44. As a Taxpayer, I want to see the disclaimer again on the results screen, so that I am reminded this is not professional tax advice before I act on the result.

### Contextual Clarification

45. As a Taxpayer, I want every question with a non-obvious IRS definition to offer an opt-in "What does this mean?" explanation, so that I can get clarification without it being forced on me.
46. As a Taxpayer, I want contextual clarification to appear at the question, not at the results screen, so that I can resolve uncertainty before I answer rather than after.
47. As a tax professional using the tool, I want IRS terminology visible as labels alongside plain-language questions, so that I can quickly identify which test I'm on without needing the clarification text.

## Implementation Decisions

### Modules

**Determination Engine** (deep module, pure TypeScript): Accepts a structured input of Subject attributes and a tax year; returns a structured result containing the overall verdict, a per-test pass/fail record, and the reason for each failure. Walks the QC → QR → MSA decision tree. No React dependencies. This is the primary unit of business logic and the primary unit under test.

**Support Calculator Engine** (deep module, pure TypeScript): Accepts a list of Payer contribution amounts and a context flag (QC or QR). Returns each Payer's percentage of total support and the pass/fail evaluation against the relevant threshold. Evaluation logic differs by context: QC checks whether the Subject's own percentage exceeds 50%; QR checks whether the Taxpayer's percentage exceeds 50%. No React dependencies. Primary unit under test alongside the Determination Engine.

**Tax Year Thresholds** (deep module, pure TypeScript): Accepts a tax year; returns all inflation-adjusted IRS thresholds for that year (gross income limit, etc.). Implemented as a lookup table covering the current year plus at least 3 prior years. Fails explicitly for unsupported years rather than silently using a wrong value.

**Global App Context**: Holds the selected tax year and disclaimer acknowledgment state. Provided at the root level so all three flows inherit it.

**Determiner Context**: Holds wizard state for the "Can I claim someone?" flow. Provides `next()`, `back()`, and `goTo(step)` navigation alongside state-update dispatchers.

**Independence Context**: Holds wizard state for the "Can someone claim me?" flow. Manages two-phase navigation: Phase 1 (self-screening) and Phase 2 (claimer-specific). Phase 2 is only entered if Phase 1 does not produce a disqualifying result.

**Calculator Context**: Holds wizard state for the "Who provided support?" standalone flow.

**Screens**: One stateless component per wizard step. Each screen receives state and dispatch from its context; it owns no logic. The router maps step indices to screen components for each flow.

**Contextual Clarification Component**: A reusable opt-in component rendered alongside any question that has a non-obvious IRS definition. Accepts a title and body and renders inline on demand. Does not affect wizard navigation state.

### Key architectural decisions

- Support Calculator runs as inline wizard steps, not a sub-session. See ADR-0001.
- Independence Check uses a two-phase self-screening structure. See ADR-0002.
- MVP support question uses tiered affirmation + two-number entry; full IRS Worksheet 2 deferred. See ADR-0003.
- Tax year is selected globally at app entry; all thresholds are looked up from a keyed table, never hardcoded.
- QC → QR transition is automatic on QC failure; no user prompt.
- The app is a determination engine, not an advisor. Results explain why a determination was reached; they do not suggest how to change it.

## Testing Decisions

Good tests for this app test external behavior, not implementation details. A test should describe a realistic scenario (a specific set of Subject attributes and a tax year) and assert on the structured result — verdict, which tests passed, which failed — without caring how the engine arrived at it internally. Tests should not reach into internal state or mock internal functions.

**Determination Engine**: Primary test target. Cover the full decision tree: QC pass, QC fail → QR pass, QC fail → QR fail, MSA detection, each individual test failing in isolation, edge cases (age test disability branch, Form 8332 residency branch, member-of-household QR path, joint return disqualifier, citizenship disqualifier).

**Support Calculator Engine**: Primary test target. Cover percentage computation for single and multiple payers, the QC vs QR evaluation context, the 50% threshold boundary conditions, and MSA detection (no single payer exceeds 50% but combined they do).

**Tax Year Thresholds**: Cover correct threshold values for each supported year and explicit failure for unsupported years.

**Contexts and screens**: Not primary test targets. Wizard navigation and UI state are better validated through integration or end-to-end tests if needed. The engine tests provide the correctness guarantee; screen tests would only duplicate it.

## Out of Scope

- **IRS tiebreaker rules**: When two taxpayers both meet QC requirements for the same child, the app notes that tiebreaker rules apply and refers to a tax professional. The app does not adjudicate between competing claimers.
- **Full IRS Worksheet 2 Support Calculator**: Category-by-category structured input (housing at fair market value, food, medical, education, transportation) is deferred post-MVP. MVP uses tiered affirmation and two-number entry.
- **Session persistence**: Sessions are stateless. No data is saved between sessions. Persistence with a clear/reset option is deferred post-MVP.
- **N-person session tracking**: Evaluating multiple Subjects in one session with side-by-side results is deferred post-MVP.
- **Form 2120 guided execution**: The app identifies Multiple Support Agreement situations and explains what is required but does not walk users through executing the MSA.
- **Filing guidance**: The results screen does not provide form line numbers or filing instructions. It produces a determination and refers the user to their tax preparer or software.
- **Non-US tax rules**: The app applies U.S. federal IRS rules only.

## Further Notes

- The domain glossary is in `CONTEXT.md` at the repo root. All terminology in code, screens, and tests should match the glossary. Key terms: Subject (not "dependent" until confirmed), Taxpayer, Payer, Qualifying Child (QC), Qualifying Relative (QR), Multiple Support Agreement (MSA).
- Three ADRs document the most consequential architectural decisions: `docs/adr/0001` (inline support calculator), `docs/adr/0002` (two-phase independence check), `docs/adr/0003` (MVP support question phasing).
- The QR "already claimed as QC" callout on the results screen is conditional: only shown when QC failed for a non-age reason (residency, relationship, support). If QC failed solely because the Subject is over 19, not a student, and not disabled, the callout is suppressed — they cannot be anyone's QC.
- Contextual clarification is a systemic feature. Any question where the IRS definition is non-obvious should have an opt-in deep dive. Known candidates: full-time student, permanently and totally disabled, temporary absences for residency, citizenship/residency for non-US citizens, Form 8332, member of household, gross income definition.
