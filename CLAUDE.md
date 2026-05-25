# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev        # Start dev server at http://localhost:5173
npm run build      # Type-check (tsc -b) then bundle with Vite
npm run preview    # Preview the production build
npm test           # Run tests once with Vitest
npm run test:ui    # Run tests with Vitest UI
```

To run a single test file: `npx vitest run src/engine/calculator.test.ts`

## Architecture

This is a React + TypeScript wizard-style web app called **Dependent Determinator** — a tax planning tool with three entry points (see `AppSelector.tsx`):

1. **"Can I claim someone?"** — Walks the Taxpayer through IRS Qualifying Child (QC) and Qualifying Relative (QR) rules. QC is evaluated first; if it fails, QR runs automatically without prompting the user.
2. **"Can someone claim me?"** — Independence Check. Two-phase: a self-screening phase (globally disqualifying questions) followed, if needed, by a claimer-specific QC/QR evaluation. Same engine as flow 1, different question framing.
3. **"Who provided support?"** — Support Calculator. Standalone entry point for computing each payer's share of a subject's total support. Also triggered inline within flows 1 and 2 when the user cannot answer the support question directly.

See `CONTEXT.md` for the full domain glossary and design principles. See `docs/adr/` for key architectural decisions.

### Tax year

The user selects a tax year globally at app entry (before choosing a flow). All inflation-adjusted IRS thresholds are looked up from a tax-year-keyed table — never hardcoded. The table must cover the current year plus at least 3 prior years to support amended returns.

### Support question (MVP)

The support question uses a two-tier approach for MVP:
1. **Tiered affirmation** for clear cases ("I provide all / most / we share / they support themselves")
2. **Two-number entry** for uncertain cases (your contribution vs. others' total — app computes the percentage)

Full IRS Worksheet 2 category-by-category input is deferred post-MVP. The wizard flow is designed so it slots in without structural changes.

### Layers

**Engine** (`src/engine/`): Pure TypeScript functions with no React dependencies. All IRS rule logic lives here. `determiner.ts` implements `determineFinalResult()` which walks the QC → QR → Multiple Support Agreement decision tree. `calculator.ts` implements normalization, aggregation, percentage computation, and test evaluation. These are the primary units under test.

**Context + Reducers** (`src/context/`): `useReducer`-based contexts manage wizard state per flow. Each provides `next()`, `back()`, and `goTo(step)` navigation alongside state-update dispatchers.

**Screens** (`src/screens/`): Stateless wizard-step components. `App.tsx` maps step indices to screen components for each flow. `AppSelector.tsx` is the initial screen — presents the three entry points and collects the tax year before routing.

**Components** (`src/components/`): Shared UI — `WizardShell` (title/subtitle wrapper), `ResultsBreakdownChart` (Recharts pie/bar), `SupportCategoryCard`, `PayerSplitInput`, `ExplanationPanel`.

### Key domain notes

- QC-eligible relationships: child, stepchild, foster child, sibling, step-sibling, half-sibling, or descendant of any of these
- QR relationship test has two paths: named relationships OR member-of-household (full tax year cohabitation required)
- QC age test has three branches: under 19 / under 24 + full-time student / permanently and totally disabled (any age)
- Form 8332 (custodial parent release) is handled as a branch within the QC residency test
- Multiple Support Agreement (MSA): advisory result only — the app identifies the situation and explains Form 2120 requirements; it does not execute the MSA
- IRS tiebreaker rules: deferred post-MVP
- Session state is stateless for MVP (no persistence between sessions)

### TypeScript Config

Strict mode is enabled (`strict: true`) with `noUnusedLocals` and `noUnusedParameters`. The build will fail on type errors or unused symbols — run `npx tsc -b` to check without bundling.

## Coding Guidelines

**Tradeoff:** These guidelines bias toward caution over speed. For trivial tasks, use judgment.

### Think Before Coding

**Don't assume. Don't hide confusion. Surface tradeoffs.**

Before implementing:
- State your assumptions explicitly. If uncertain, ask.
- If multiple interpretations exist, present them — don't pick silently.
- If a simpler approach exists, say so. Push back when warranted.
- If something is unclear, stop. Name what's confusing. Ask.

### Simplicity First

**Minimum code that solves the problem. Nothing speculative.**

- No features beyond what was asked.
- No abstractions for single-use code.
- No "flexibility" or "configurability" that wasn't requested.
- No error handling for impossible scenarios.
- If you write 200 lines and it could be 50, rewrite it.

Ask yourself: "Would a senior engineer say this is overcomplicated?" If yes, simplify.

### Surgical Changes

**Touch only what you must. Clean up only your own mess.**

When editing existing code:
- Don't "improve" adjacent code, comments, or formatting.
- Don't refactor things that aren't broken.
- Match existing style, even if you'd do it differently.
- If you notice unrelated dead code, mention it — don't delete it.

When your changes create orphans:
- Remove imports/variables/functions that YOUR changes made unused.
- Don't remove pre-existing dead code unless asked.

The test: Every changed line should trace directly to the user's request.

### Goal-Driven Execution

**Define success criteria. Loop until verified.**

Transform tasks into verifiable goals:
- "Add validation" → "Write tests for invalid inputs, then make them pass"
- "Fix the bug" → "Write a test that reproduces it, then make it pass"
- "Refactor X" → "Ensure tests pass before and after"

For multi-step tasks, state a brief plan:
```
1. [Step] → verify: [check]
2. [Step] → verify: [check]
3. [Step] → verify: [check]
```
