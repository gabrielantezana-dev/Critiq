# Security Review

## Findings

| # | Severity | File | Lines | Vulnerability | Confidence |
|---|----------|------|-------|---------------|------------|
| 1 | 🟠 HIGH | server/credentials/login.js | 40-44 | The session cookie exposes a raw database user ID and is not server-side signed or validated. | 10/10 |
| 2 | 🟠 HIGH | server/credentials/signup.js | 3-4,29,47 | Unsalted SHA-256 password hashes make offline password cracking fast. | 10/10 |
| 3 | 🟠 HIGH | app/api/signup/route.js | 5-13 | The previous signup implementation stored submitted passwords in cleartext. This has been replaced by Supabase Auth in the current route. | 10/10 |
| 4 | 🟡 MEDIUM | server/credentials/reviews.js | 30-59 | The legacy review POST endpoint did not authenticate callers or bind reviews to a verified user. | 10/10 |
| 5 | 🟡 MEDIUM | server/credentials/login.js | 18-25 | Login logging exposed submitted email addresses and derived password hashes. | 9/10 |

## Remediation Status

- The Next.js signup and login routes now use Supabase Auth.
- Authentication tokens are stored in HTTP-only, secure-in-production, SameSite cookies.
- The reviews API verifies the authenticated Supabase user before accepting a review.
- Review input is validated for title, content, place name, category, and rating.
- Legacy plaintext-password, raw-ID session, and credential-logging server code remains in `server/` and must not be started or deployed.

## Recommended Follow-up

Remove the legacy `server/` implementation or replace it completely with the Next.js route handlers and a verified Supabase Auth session flow. Existing legacy password hashes cannot be safely migrated automatically; require password reset for affected accounts.
