# Defect and regression record
The baseline dashboard linked View Reports to #. That target only changes a fragment. See before.txt from commit 1332678. The fixed link opens my-reports.html and requests the authenticated student's rows. See after.txt and the /my-items requests in both browser logs. Each UI run edited an item, used this link, resolved it, confirmed it disappeared under Open and deleted it. The login form also gained explicit label associations. Tab now reaches email first and Escape closes details.

## Insufficient evidence case
A startup message and SQLite connection appeared on port 3000, but the browser timed out. Neither log proves that the intended process owns the port. In-process route checks succeeded, but a Windows request received no HTTP status. A separate loopback listener on 3001 displayed the login page. This isolates a working configuration without identifying the precise cause of the first timeout. To distinguish a port conflict from network isolation, inspect the listening PID, the process start time and HTTP results from the same network context. The app now logs its address only on a successful listen event and reports bind errors.

## Compatibility
Chrome 158 at 1366 and 360 pixels and Edge 159 at 360 pixels passed the complete browser flow. Edge exited before navigation in the first environment. Its separate Windows run passed. The tests check document width, label associations, keyboard entry and dismissal. Manual screen reader testing and a non-Chromium engine remain outside this evidence.

