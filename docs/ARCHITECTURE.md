# Architecture

## System components
- **Web dashboard:** account onboarding, Google connection, channel mapping, Drive folder selection, queue review, schedule configuration, upload history.
- **API:** session validation, tenant authorization, channel and folder configuration, queue operations, schedule calculation.
- **Database:** users, workspaces, Google connections, channel mappings, schedules, videos, upload jobs, and audit events.
- **Queue:** durable job dispatch with retry and dead-letter handling.
- **Worker:** obtains a short-lived job lease, downloads a Drive file to ephemeral disk, uploads through YouTube Data API, confirms the resulting video, then deletes the temporary file.

## Isolation model
Every customer-owned row carries a workspace/tenant identifier. Every query and mutation must enforce that boundary server-side. Row-level security is required for user-facing database access. A Google connection can map to multiple channels, but each channel mapping has its own Drive folder, queue, schedule, and history.

## Upload lifecycle
`DISCOVERED → READY → QUEUED → UPLOADING → VERIFYING → SCHEDULED`

Terminal/error states: `PUBLISHED`, `FAILED`, `NEEDS_ATTENTION`, `CANCELLED`.

Use a unique idempotency key per channel + Drive file + intended publishing slot. A retry must not create a second upload if the first upload already succeeded.

## Scheduling
Store timestamps in UTC and retain an IANA timezone per channel schedule. Convert local publishing slots to UTC at enqueue time. Use YouTube's confirmed scheduling response; never mark a video scheduled based only on an API request being sent.

## Google integration
Use OAuth user consent and least-privilege scopes. Discover channels after authorization and require the user to confirm the target channel. Do not assume a Google identity maps to exactly one YouTube channel. Verify the target channel context before upload.

## Hosting boundary
GitHub Actions is for CI, tests, and release automation—not the production multi-tenant worker. Hosted SaaS requires a durable queue, always-available worker execution, secure secret storage, and operational monitoring. Self-hosters may deploy the API and worker on infrastructure they control.
