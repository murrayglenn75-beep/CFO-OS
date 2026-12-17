# Governed-finance change and experiment protocol (December 2026)

## Trust rules
Financial truth comes from validated sources and deterministic reconciliation. AI explanations are not accounting records, authorization or evidence of settlement. Keep all demo data synthetic.

## Required acceptance cases
- Source schema/data integrity, duplicate imports, contradictory records, temporal corrections, reconciliation completeness and access separation.
- Approved metric definitions must be versioned. When comparing two financial periods, cite definitions, evidence source and effective dates. Do not allow free-text terms to silently redefine KPIs.
- Adversarial fixtures: fabricated source, stale report, forged tool result, injected instructions in a ledger description and missing approval evidence.
- Experiment results must compare identical holdout datasets and report accuracy, unsupported assertions, latency, cost and unchanged financial invariants.
- Use isolated agent changes with a pinned spec and independent review. Do not let agents approve their own finance actions.

## Reproducible checks
Run `npm run lint`, `npm test`, `npm run security:scan-public`, `npm run verify:manifest`, and `npm run build` before calling a release validated. Attach commit hash, exact logs and any unavailable checks in the PR.

Human approval is required for finance action gates, data boundaries, migrations, public exports and external integrations. Never equate a green coding test with regulatory certification.
