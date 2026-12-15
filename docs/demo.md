# Campus Lost and Found Hub | Live demonstration

Allow about five minutes. Use fictional information and a separate browser profile for the second student. Start with npm.cmd start and open http://127.0.0.1:3001/. Do not show passwords, session cookies or database user rows on the projector.

## 0:00–0:40 | The problem
“A student leaves a wallet in the library. Someone else finds it later. The hub gives both students one searchable record of what happened and whether the item has been returned.”

## 0:40–1:40 | Submit a report
Register a demonstration account. Choose Report Lost Item. Enter Blue wallet, Silver zip, Personal Items, Library and yesterday’s date. Submit. Point out the saved detail view.
“The session tells Express who owns the report. The server validates the fields and SQLite creates an open record. The response contains its new ID.” Show the POST and 201 in the saved HTTP log.

## 1:40–2:35 | Find it
Close details. Search for wallet and filter by Lost, Library and Open. Try a keyword with no results, then clear. Open the same report in another browser profile.
“Each search becomes a GET request. Matching rows are rendered as text. The second student can inspect the report but cannot manage it.” Show the 401 and 403 checks in tests/api.test.js and evidence/http/api.txt.

## 2:35–3:45 | Manage it
Return as the owner. Open My Reports, edit the location and save. Return to My Reports, select Open, press Search and resolve the wallet. Clear filters and open the record again.
“The server checks the session and owner before updating. It sets the status and time together. The item disappears from Open because it is still stored as resolved.” Delete only the fictional demonstration record if showing DELETE.

## 3:45–5:00 | Evidence
Show evidence/quality/clean-test.txt and the mobile screenshot. Explain that the automated test restarted Node and retrieved the edited location. Describe the broken My Reports link and how the browser test now follows it.

## Individual defense
Both presenters should be able to explain the whole journey.
- Why 401 versus 403? The first request has no valid session. The second identifies someone without permission.
- Why PATCH? Only supplied fields change. The server rejects unknown keys and prevents reopening a resolved report.
- Why query SQLite after HTTP success? A response alone cannot prove that the expected row changed.
- What happens after restart? Reports persist. In-memory sessions end and students sign in again.
- Why use textContent? It displays angle brackets literally, so text from a report cannot create page elements.
- Why keep both endpoint names? Monica’s original /api/items still works while the interface uses the proposal’s /api/reports.

