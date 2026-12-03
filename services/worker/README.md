# Background worker

Responsibilities:
1. Claim a queued job using a durable lease.
2. Confirm the job is still valid and not already completed.
3. Fetch the Drive media file to ephemeral storage.
4. Upload to the explicitly mapped YouTube channel.
5. Verify the returned YouTube resource and scheduled publish time.
6. Persist the result and clean temporary media.
7. Retry transient failures with bounded exponential backoff; route permanent failures to NEEDS_ATTENTION.

Do not run production uploads from GitHub Actions. Implementation pending.
