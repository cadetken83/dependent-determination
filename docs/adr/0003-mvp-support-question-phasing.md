# MVP defers full IRS Worksheet 2 support calculator in favor of a simplified support question

> **Superseded in part (Slice 4):** The standalone Support Calculator (entry point 3) shipped with full IRS Worksheet 2 category-by-category input in MVP, overriding the deferral below. Subject payer entries also track sources of self-support funds (earned income, savings, Social Security, scholarship). The inline support question within DD/IC flows (tiered affirmation + two-number entry) is unchanged and still governed by this ADR.

The full Support Calculator vision — category-by-category structured input mirroring IRS Publication 501 Worksheet 2 (housing at fair market value, food, medical, education, transportation, etc.) — is deferred post-MVP. For MVP, the support question uses a two-tier approach:

1. **Tiered affirmation** for clear cases: "I provide all of their support / I provide most of it / We share it / They support themselves." Handles the majority of users who know their situation without needing to enumerate categories.
2. **Two-number entry** for uncertain cases: "How much did you contribute? How much did others contribute?" The app calculates the percentage. Simpler than full category breakdown, more accurate than a single yes/no.

We chose this because the Dependency Determination flow is the primary MVP deliverable. Support is a test within that flow — important, but not the reason users come to the app. Most clear-case users would find a full IRS worksheet disproportionate to their need. The wizard flow is designed so the full calculator slots in post-MVP without structural changes to the surrounding steps.

## Consequences

- The full Support Calculator (standalone "Who provided support?" entry point) shares this simplified input in MVP. Post-MVP, it gets the full category-by-category experience.
- Two-number entry captures totals, not categories — users who need to account for in-kind support (housing, health insurance) may undercount. This is an accepted limitation for MVP.
