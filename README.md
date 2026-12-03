# ARNZO AutoPublisher

Personal YouTube publishing control room: manage videos in Google Drive and publish them to explicitly selected YouTube channels.

**Current mode:** Single-owner setup in progress. Login UI is intentionally absent. Publishing APIs remain locked until owner authentication, secure token storage, and authorization are implemented.

## Product decisions
- License: MIT
- Current deployment: personal / single-owner
- Future option: open-source self-hosted and hosted SaaS, only after tenant isolation is implemented and tested.
- One Google identity may manage multiple YouTube channels; each channel has an independent Drive folder, queue, schedule, and upload history.
- Video files stay in Google Drive. Workers use temporary storage only while transferring a video.

## Planned workflow
1. Owner opens the private workspace.
2. Owner connects Google for YouTube/Drive permissions.
3. App discovers channels and requires explicit channel selection.
4. Owner maps a Drive folder to each channel.
5. Owner configures timezone and publishing slots.
6. Worker uploads, verifies, and schedules videos.
7. Dashboard records confirmed upload outcomes.

## Repository layout
- `apps/web` — dashboard and edge entry point
- `services/api` — authenticated API and scheduling logic
- `services/worker` — background upload worker
- `docs` — architecture, security, Firebase setup, and roadmap
- `firestore.rules` — fail-closed owner-only database rules

## Current status
The public landing/workspace preview is deployed. Firebase project credentials, verified owner UID, Google YouTube OAuth, data operations, and upload worker are not configured yet. See [Firebase setup](docs/FIREBASE_SETUP.md) and [Roadmap](docs/ROADMAP.md).

## Security
Never commit Google OAuth secrets, refresh tokens, service-account keys, or customer data. Firestore access is denied until the verified owner UID is configured.

## License
MIT — see [LICENSE](LICENSE).
