# Security requirements

- Encrypt Google refresh tokens at rest with a managed key; never return tokens to browsers.
- Keep OAuth client secrets and database service-role keys server-side only.
- Use least-privilege OAuth scopes and explain requested access.
- Enforce tenant/workspace authorization on every API operation and database row.
- Apply row-level security; test cross-tenant access denial.
- Validate channel ownership and explicit channel selection before enqueueing uploads.
- Do not log access tokens, refresh tokens, video contents, or sensitive OAuth responses.
- Use short-lived signed URLs only where required; avoid public Drive links.
- Download media to ephemeral worker storage and delete it after success or failure cleanup.
- Rate-limit OAuth callbacks and queue mutations; validate CSRF/state and webhook signatures.
- Maintain audit events for connect/disconnect, channel mapping, schedule changes, and upload actions.
- Provide token revocation and account disconnection flows.
