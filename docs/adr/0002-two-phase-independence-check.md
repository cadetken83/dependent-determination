# Independence Check uses a two-phase structure: self-screening then claimer-specific

The "Can someone claim me?" flow differs structurally from Dependent Determination. Rather than asking about a specific potential claimer upfront, it first runs a self-screening phase with globally disqualifying questions (did you provide more than half of your own support? did you live alone? was your gross income above the threshold?). If any of these disqualify, the result is immediate — "you cannot be claimed as a dependent by anyone" — without needing to know who the potential claimer is. Only if Phase 1 does not disqualify does the wizard ask about a specific claimer and run the full QC/QR tree.

We chose this structure because many users will get a definitive answer in 2-3 questions (self-supporting, high income, or living alone), and forcing them to identify a specific claimer first adds unnecessary friction. The one-claimer-per-session constraint still applies in Phase 2; users with multiple potential claimers are advised to restart.

## Consequences

- Phase 1 questions must be carefully ordered: support percentage and gross income are the strongest early disqualifiers and should come first.
- The engine receives the same inputs regardless of phase — Phase 1 simply short-circuits before the relationship/age/residency tests.
