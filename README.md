# Campus Lost and Found Hub
MSA University • CSE5531 / CSE362c • Fall 2026  
Team: Minnatallah Mohamed and Monica Nader Nabeeh

Students and staff can find missing belongings and report items found on campus. An open report becomes resolved when the item is returned.

- J1. Browse by keyword, type, category, location and status. Inspect one report.
- J2. Sign in and submit a dated report. The server assigns ownership and stores it in SQLite.
- J3. Owners manage their reports. Administrators can moderate reports. Resolution records the time of return.

Claims, delivery, payments, matching, chat and public deployment are outside the proposal.
Repository: https://github.com/minnatallahmohamed-a11y/campus-lost-and-found


## Run locally
Tested on Windows with Node.js 26.15.0 and npm 11.21.3. Use Node 24 or 26 with npm. Git is needed only for repository operations. In a fresh checkout, open the folder containing package.json in VS Code and run in PowerShell:

    npm.cmd ci
    npm.cmd test
    npm.cmd start

Open http://127.0.0.1:3001/ and keep the terminal running. Stop with Ctrl+C. If the port is busy, set $env:PORT='3010' before starting and use the displayed link. The app listens only on the local computer. No cloud account or separate database service is needed.

SQLite creates database/campus.db on first run. It starts empty. Register a fictional account and submit a report to populate it. An older database gains a nullable resolved_at column automatically. Back up an existing database before upgrading. Set CAMPUS_DB to an absolute filename to use another database. A session key is generated at startup unless SESSION_SECRET is provided externally. Never commit a key or database. Restarting signs users out.

## Journeys
1. Open Browse without signing in. Search by title or description and combine type, category, location and status. Press Search. Clear filters restores all reports. View details opens a keyboard-dismissable dialog.
2. Create an account with a valid email, a name of 2–80 characters and a password of at least eight characters and at most 72 UTF-8 bytes. Select Lost or Found from the dashboard. Enter title and location (2–100 characters), description (2–1000), listed category and a valid date up to today in Cairo. Submit to open the saved record.
3. Open Dashboard → My Reports. Edit an open record, mark it resolved or confirm deletion. Resolved reports cannot be edited or resolved again. Use Browse to moderate if authorized.

Administrator access is off by default. Only a trusted operator should set CAMPUS_ADMIN_ID to the numeric ID of a verified existing account in the chosen database before startup. Never use an unassigned ID. Clear it before switching databases. No public registration field grants access. The suite exercises this role with a disposable third account.

## API and checks
GET /api/reports accepts q, type, category, location and status. GET /api/reports/:id returns details. GET /api/reports/my-items requires authentication. POST creates (201), PATCH edits or resolves (200) and DELETE removes (204). Send JSON for writes. /api/items remains compatible. Errors include 400 invalid input, 401 no session, 403 forbidden, 404 missing report and 409 conflict. Authentication uses /api/auth/register, /login, /logout and /me under the same prefix.

npm.cmd test uses a fresh temporary database and real HTTP requests. Optional browser checks require installed Chrome or Edge and Playwright 1.57.0. In a disposable checkout run:

    npm.cmd install --no-save playwright@1.57.0
    node tests/ui.cjs
    node tests/ui.cjs --edge

Each test removes its temporary database. Browser tests refresh the evidence screenshots. The evidence folders contain synthetic data, HTTP output, migration and regression notes. See docs/demo.md for the demo and defense, docs/milestones.md for progress and docs/Report.docx for the report. The slide deck opens offline in a browser or PDF viewer.

## Release
Local tag v1.0.0. Use git rev-parse v1.0.0^{commit} in Git Bash to identify the version. The release ZIP contains tracked files only. A separate Git bundle preserves the local history. To inspect it in a fresh directory use git clone Campus-Hub.bundle Campus-Hub. Do not overwrite the team's existing branch. The original archive carried no Git history.

