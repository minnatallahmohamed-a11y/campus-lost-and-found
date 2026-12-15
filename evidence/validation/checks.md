# Input and state checks
Run npm test from the repository. tests/api.test.js specifies each payload. See evidence/http/api.txt.

- Requests 7–14 submit a blank title, excessive description, invalid category, future date, impossible date, missing location, forged owner and invalid type. All return 400. The next valid record has ID 1.
- A combined query returns one record. A missing keyword gives zero. An unexpected status returns 400.
- An invalid transition leaves every field unchanged. The first resolution stores an ISO timestamp. A second attempt returns 409.
- The updated location survives a real process restart. The deleted row is absent on a fresh database read and GET returns 404.

