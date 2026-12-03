# Google OAuth and multi-account setup

ARNZO AutoPublisher is a single-owner workspace that can connect multiple Google accounts. Each account is stored separately and its YouTube channels are discovered independently.

## Cloudflare Worker bindings and secrets

Create a Workers KV namespace named `ARNZO_AUTOPUBLISHER_AUTH` and bind it as `AUTH_KV`.

Configure these Worker variables/secrets:
- `GOOGLE_CLIENT_ID` — Google OAuth web client ID
- `GOOGLE_CLIENT_SECRET` — Google OAuth client secret (secret)
- `GOOGLE_REDIRECT_URI` — `https://arnzo-autopublisher.ashuk162720.workers.dev/api/google/callback`
- `OWNER_GOOGLE_EMAILS` — comma-separated allowlist of Google account emails permitted to connect
- `TOKEN_ENCRYPTION_KEY` — base64-encoded 32 random bytes (secret)

Never commit secrets or paste them into chat. Add every Gmail account you intend to connect to `OWNER_GOOGLE_EMAILS`.

## Google Cloud Console

1. Enable YouTube Data API v3 and Google Drive API.
2. Configure the OAuth consent screen and add each allowed account as a test user if the app is in Testing.
3. Create OAuth Client ID → Web application.
4. Add the redirect URI above to Authorized redirect URIs.
5. Configure the requested scopes: openid, email, YouTube readonly, YouTube upload, Drive readonly.

## Implemented endpoints

- `GET /api/google/connect` — starts OAuth; supports optional `?email=` login hint.
- `GET /api/google/callback` — verifies the Google identity against the email allowlist and stores an encrypted refresh token per Google subject.
- `GET /api/google/accounts` — lists connected Google accounts (owner session required).
- `POST /api/google/disconnect` — disconnects one account by its Google subject.
- `GET /api/google/status` — reports connected accounts.
- `GET /api/youtube/channels?account=<google-sub>` — discovers YouTube channels for one connected Google account.

## Still pending

Dashboard account/channel picker UI, Drive folder discovery and channel-folder mapping, per-channel queue, YouTube upload, scheduling, durable job processing, and end-to-end tests. OAuth cannot work until Cloudflare secrets and Google Cloud configuration are supplied.
