# Support Calculator runs as inline wizard steps, not a sub-session

When a user cannot answer the support test question directly, the Support Calculator is triggered as additional steps inserted into the current wizard flow — not as a separate tool session that launches and returns a result. The user experiences it as a seamless continuation of the same wizard. We chose this over a sub-session approach because the added state complexity (pausing a wizard, handing off context, receiving a result back) has no user-perceivable benefit. The user has no reason to know they've "entered" a sub-tool; from their perspective they're just answering more questions.

## Considered Options

- **Sub-session**: Support Calculator launches as a separate wizard context, computes a result, then hands it back to the parent wizard to resume. Cleaner separation of concerns, but requires non-trivial state handoff and resume logic.
- **Inline steps** *(chosen)*: Support Calculator questions are inserted as additional wizard steps within the same session. No navigation change; the parent wizard resumes immediately after the last calculator step.
