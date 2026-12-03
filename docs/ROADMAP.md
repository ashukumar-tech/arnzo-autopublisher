# Roadmap

## Phase 0 — Foundation
- [x] Confirm product scope: MIT, open source + SaaS, one Google identity / multiple channels
- [x] Create repository documentation and security boundaries
- [ ] Choose application framework, database, and durable queue
- [ ] Add CI, linting, formatting, and test scaffolding

## Phase 1 — Single-user MVP
- [ ] Google OAuth connect/disconnect
- [ ] Channel discovery and explicit target-channel confirmation
- [ ] Connect one Drive folder per channel
- [ ] List and preview eligible video files
- [ ] Per-channel schedule and timezone
- [ ] Queue review and manual approval
- [ ] Worker upload, verification, retries, and duplicate prevention
- [ ] Upload history and actionable error states

## Phase 2 — Multi-tenant SaaS
- [ ] Workspace and membership model
- [ ] Database row-level security and tenant-isolation tests
- [ ] Encrypted token vault and key rotation
- [ ] Billing, quotas, usage limits, and admin operations
- [ ] Monitoring, alerts, and support tooling

## Phase 3 — Open-source release
- [ ] Docker-based self-host deployment
- [ ] Setup guide and environment validation
- [ ] Contribution guide, tests, and release workflow
- [ ] Document YouTube API project and channel eligibility constraints

## Non-goals for MVP
- Editing or generating videos
- Scraping YouTube
- Guaranteeing upload or publishing independent of Google/YouTube API availability
- Using GitHub Actions as an always-on production worker
