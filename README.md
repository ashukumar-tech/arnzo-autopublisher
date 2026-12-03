# ARNZO AutoPublisher

Open-source and hosted SaaS platform for managing scheduled YouTube video publishing from Google Drive.

**Status:** Foundation / architecture stage. This repository is not yet a working uploader.

## Product decisions
- License: MIT
- Delivery: open source + hosted SaaS
- One Google identity may manage multiple YouTube channels; each channel has an independent Drive folder, queue, schedule, and upload history.
- Video files stay in Google Drive. Workers use temporary storage only while transferring a video.

## Planned workflow
1. Sign in and connect Google.
2. Discover and explicitly confirm the YouTube channel to publish to.
3. Select a Drive folder for that channel.
4. Configure timezone, daily publishing slots, and default metadata.
5. Review the queue and approve videos.
6. A hosted worker downloads, uploads, verifies, and schedules each video.
7. The dashboard records the YouTube video ID, publish time, and result.

## Repository layout
- `apps/web` — dashboard
- `services/api` — authenticated API and scheduling logic
- `services/worker` — background upload worker
- `supabase/migrations` — initial database schema (planned)
- `docs` — architecture, security, and roadmap

## Development status
This commit establishes product scope and technical boundaries. OAuth, database migrations, API endpoints, worker, dashboard, and deployment are not implemented yet. See [Roadmap](docs/ROADMAP.md).

## Security
Never commit Google OAuth secrets, refresh tokens, service-role keys, or customer data. See [Security](docs/SECURITY.md).

## License
MIT — see [LICENSE](LICENSE).
