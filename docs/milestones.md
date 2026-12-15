# Milestone reports
## M0 • Scope and baseline
Inspected the supplied ZIP against the proposal. Preserved the original ZIP and the separate Desktop copy. Login rendered at port 3001. Five handler checks passed, as recorded in evidence/quality/baseline.txt. Two existing reports were counted without exporting data. Removed the embedded session key before the first local commit. Excluded live data and dependencies. This archive contained no Git metadata. The configured origin is from the proposal. Remote history and permissions remain unverified because DNS failed. Reconcile histories before pushing.

## M1 • Accessible page structure
Kept the existing navy cards and forms. Added shared CSS, focus styles, live feedback and explicit label associations. Replaced the dead reports link and removed the out-of-scope claims placeholder. Browser measurements follow in M4.

## M2 • Client interactions
Separated scripts from pages. Search submits explicit state, ignores stale responses and renders cards with textContent. Added accessible details dialog and edit, resolve and confirmed deletion actions. Reused the two original submission forms. These controls depend on M3 endpoints.

## M3 • API and SQLite
Added /api/reports while preserving /api/items. Existing databases gain a resolution timestamp column. Introduced server validation, session regeneration, origin checks and guarded changes. A full npm test run logged 39 expected HTTP results and verified stored values, restart persistence and access denials on disposable records. UI integration is checked in M4.

## M4 • Regression and evidence
Chrome 1366 and 360 and Edge 360 passed. Checked labels, width, keyboard access, safe text and all three journeys. Captured test-only screenshots and HTTP logs. A direct comparison confirmed original user and report values survived migration. Documented the broken link and inconclusive port diagnosis.

## M5 • Local release v1.0.0
The Windows terminal installed the lockfile in a separate clean directory (129 packages), and the same API test passed there. The updated login opened on port 3001 with npm.cmd start. The Word report uses the professor's original eight headings. The repository version omits IDs and emails. The private copy retains the team details. Presentation.html works offline with arrow keys and Presentation.pdf contains the same eight slides. The demonstration and defense prompts are in demo.md. This is a local release. GitHub publication, student review of the contribution statement and the individual defense are separate steps.
