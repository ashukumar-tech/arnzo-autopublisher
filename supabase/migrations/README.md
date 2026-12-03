# Database migrations

Planned entities:
- workspaces
- workspace_members
- google_connections
- youtube_channels
- channel_drive_folders
- channel_schedules
- videos
- upload_jobs
- upload_events

All tenant-owned tables require workspace_id, appropriate foreign keys, indexes, and row-level security policies. Add cross-tenant isolation tests before enabling SaaS access. SQL migration pending.
