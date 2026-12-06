# Synthetic month-end close
The synthetic May scenario starts with an entity identity conflict and an uncoded card charge. The read-only copilot reports both and marks the close as requiring review. An authenticated controller may qualify a reconciliation for review but cannot qualify board-pack publication while the server's frozen fixture still has either exception. A stale browser count cannot clear the server gate.

Run the repository unit tests and research pilots, build the production bundle, and then run the test below. It runs the built server bound to loopback with a synthetic local identity fixture and the deterministic fallback. It records both qualification results in the local audit log. It never uses real accounts, a live database, the model provider, or any real transaction or publication.

    npm ci
    npm test
    node --test research/test_metric_ontology.mjs
    python3 -m unittest discover -s research -p test_pmo_3x3.py
    npm run build
    node --test test/synthetic-month-close.test.mjs

The research pilots remain offline. The ingestion and reconciliation views illustrate a synthetic scenario; browser changes are not persisted to a ledger and do not resolve the authoritative demo exceptions.
