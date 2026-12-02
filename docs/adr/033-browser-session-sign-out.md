# ADR-033: Browser-session sign-out

Accepted 2026-12-02 for S04. This updates the logout behavior in
[ADR-016](016-browser-sessions-and-safe-return.md). Ordinary browser sign-out
revokes the cookie shared by tabs in that browser session. **Sign out everywhere**
uses the existing account-wide revocation and also ends native bearer sessions.
Password reset and email correction keep their account-wide behavior.

Each new browser JWT has a random identity. Store the digest of a revoked
cookie with its signed expiry and check the digest before granting cookie
access. Existing cookie JWTs can use the same digest check. Revocation and
the audit of its scope commit together before the server clears the cookie.
Expired entries can be pruned on later browser sign-outs. A request already
authorized before sign-out may finish. Later requests using the revoked cookie
are denied across API processes. The existing native and account-wide logout
contract remains available at `/auth/logout`.

Clearing only the cookie would leave copies usable until expiry. Storing only
revocations preserves the short-lived cookie model and avoids database writes on
every sign-in. Roll back to code that enforces revocations or rotate the signing
secret before running code that predates the digest check.
