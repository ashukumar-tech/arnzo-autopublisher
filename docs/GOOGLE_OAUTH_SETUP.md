# Google OAuth and YouTube channel setup

This is a single-owner Google connection, not an app login or multi-user signup. The owner authorizes Google once; a secure HttpOnly cookie remembers the owner session. The callback only accepts the configured owner email.

## Cloudflare Worker bindings and secrets

Create a Workers KV namespace named `ARNZO_AUTOPUBLISHER_AUTH` and bind it to the Worker as `AUTH_KV`.

Set these Worker variables/secrets:
- `GOOGLE_CLIENT_ID` — Google OAuth web client ID
- `GOOGLE_CLIENT_SECRET` — Google OAuth client secret (secret)
- `GOOGLE_REDIRECT_URI` — `https://arnzo-autopublisher.ashuk162720.workers.dev/api/google/callback`
- `OWNER_GOOGLE_EMAIL` — exact Google account email allowed to own this instance
- `TOKEN_ENCRYPTION_KEY` — base64-encoded 32 random bytes (secret)
- `SESSION_SIGNING_SECRET` — random secret reserved for session hardening (secret)

Do not commit any of these values to GitHub or paste secrets into chat.

## Google Cloud Console

1. Create/select a Google Cloud project and enable YouTube Data API v3 and Google Drive API.
2. Configure OAuth consent screen.
3. Create OAuth Client ID → Web application.
4. Add the redirect URI above to Authorized redirect URIs.
5. Add the scopes used by this app: openid, email, YouTube readonly, YouTube upload, Drive readonly.
6. If the consent screen is in Testing, add the owner Google account as a test user.

## Current implemented endpoints
- `GET /api/google/connect` — starts OAuth with CSRF state and offline access.
- `GET /api/google/callback` — exchanges code, verifies the configured owner email, encrypts and stores refresh token in KV, sets HttpOnly session cookie.
- `GET /api/google/status` — reports connection status to the owner session.
- `GET /api/youtube/channels` — discovers channels for the connected Google account.

## Not implemented yet
Drive folder discovery, channel-to-folder mapping, video queue, upload worker, scheduling, disconnect/revocation, and full automated security tests. The OAuth app must be configured before the Connect button works.
