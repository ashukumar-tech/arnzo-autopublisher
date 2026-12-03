# Google OAuth and multi-account publishing

ARNZO AutoPublisher supports multiple Google accounts. Each connected Google account is stored separately, its YouTube channels are discovered independently, and each channel can map to its own Drive folder and queue.

## Cloudflare Worker

- Worker: `arnzo-autopublisher`
- Public URL: `https://arnzo-autopublisher.ashuk162720.workers.dev`
- KV binding: `AUTH_KV` → `ARNZO_AUTOPUBLISHER_AUTH`
- Cron trigger: `*/5 * * * *` (checks queued videos every five minutes)

## Required Cloudflare secrets

- `GOOGLE_CLIENT_ID` — Google OAuth web client ID
- `GOOGLE_CLIENT_SECRET` — Google OAuth client secret
- `GOOGLE_REDIRECT_URI` — `https://arnzo-autopublisher.ashuk162720.workers.dev/api/google/callback`
- `TOKEN_ENCRYPTION_KEY` — base64-encoded 32 random bytes

Do not commit these secrets to GitHub. They are not currently configured, so live Google authorization and publishing cannot be tested yet.

## Google Cloud Console

1. Enable YouTube Data API v3 and Google Drive API.
2. Configure the OAuth consent screen.
3. Create OAuth Client ID → Web application.
4. Add the redirect URI above to Authorized redirect URIs.
5. Configure the requested scopes: openid, email, YouTube readonly, YouTube upload, Drive readonly.
6. If the consent screen is in Testing, add each Google account to the test-user list.

## Implemented API

- `GET /api/google/connect` — starts Google OAuth and lets the user choose an account.
- `GET /api/google/callback` — verifies the Google identity and stores an encrypted refresh token per Google subject.
- `GET /api/google/accounts` — lists connected Google accounts.
- `POST /api/google/disconnect` — disconnects one Google account.
- `GET /api/youtube/channels?account=<google-sub>` — discovers channels for a connected account.
- `GET /api/drive/folders?account=<google-sub>` — lists Drive folders.
- `GET /api/drive/files?account=<google-sub>&folder=<folder-id>` — lists video files in a folder.
- `POST /api/channel/config` — saves the Drive folder mapping for a channel.
- `GET/POST/DELETE /api/queue` — reads, adds, and removes queued items for a channel.
- `GET/POST /api/schedule` — stores channel-specific schedule settings.
- Cron worker — attempts due Drive-to-YouTube uploads, retries failures up to three times.

## Operational limitations

The current queue and channel configuration use Workers KV, which is suitable for this single-owner prototype but is not a transactional job database. Uploads currently buffer a Drive video in Worker memory; large files may exceed runtime limits. Cron publishing is implemented but requires Google credentials and real channel tests. OAuth app verification/quota eligibility may also be required before broad use. Do not treat this as production-proven until live end-to-end uploads are tested.
