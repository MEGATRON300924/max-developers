# MAX Hosting Tools in Normal MAX Webchat

Status: Hosting connector architecture and safety contract. Start with https://developers.max-ai.name.ng/docs/max-auth and https://developers.max-ai.name.ng/docs/partner-integrations.

## Customer experience

Customers link their hosting account from the hosting provider's own website or customer panel through the approved MAX Auth flow. After linking, they can use the normal MAX Webchat; they do not need a separate hosting chatbot.

Example: "Can you install Geyser on my Minecraft server?" MAX identifies the linked provider, lists eligible servers, asks which one if there are multiple, inspects the selected server, explains the plan, asks for explicit confirmation, executes through the provider connector, verifies the result, and reports what changed.

When the request is ambiguous, ask a short clarification. If the user has only described a problem, MAX can offer to perform a setup after explaining what it intends to do.

## Server-side tool broker

1. Authenticate the MAX user and conversation.
2. Resolve active partner account links through the MAX Auth internal API.
3. Resolve server resources owned by the linked hosting customer.
4. Verify partner approval, customer consent, approved scopes and operation policy.
5. Request a short-lived connector JWT from MAX Auth, bound to user, partner, linked account, server, conversation and allowed action.
6. Call the approved public HTTPS connector server-to-server.
7. Audit the request, confirmation, operation, result and usage.

The connector JWT expires after 60 seconds and is signed using the MAX Auth OIDC signing key. Partners verify it with https://auth.max-ai.name.ng/.well-known/jwks.json. Validate issuer, partner Business ID audience, key ID, expiry, unique token ID/replay, partner customer, linked account, resource, operation and scope. Independently verify that the server belongs to the partner customer.

MAX Webchat must never call Pterodactyl directly with a raw panel API key. The model must never receive panel credentials.

## Initial read-only capabilities

- List servers visible to the linked customer.
- Read server status, resource limits, allocation and startup metadata.
- Read recent console output and logs.
- Browse only permitted file paths and read configuration files.
- Inspect server software and installed plugin metadata.

## Write capabilities — explicit confirmation required

- Upload a verified known plugin artifact.
- Create or update a validated configuration file, with backup.
- Start, stop or restart a server.
- Install or remove a plugin after compatibility and path checks.

Every tool must have a narrow typed schema and server-side authorization. Never execute arbitrary model-generated shell commands. Do not expose unrestricted SFTP, host root, panel admin credentials or cross-customer lookups.

## Geyser installation

1. Select the target server; do not guess if the user has multiple.
2. Confirm the server is a supported Java server and inspect software, Minecraft version, Java compatibility, plugin directory, free space and existing Geyser/Floodgate.
3. Resolve the official Geyser distribution for that server type/version. Verify its source and checksum where published.
4. Explain the required files, Floodgate dependency where relevant, UDP port and configuration changes.
5. Back up every file that will be changed.
6. Show the exact plan and request explicit confirmation.
7. Download only from a verified official source using a controlled backend downloader and upload through the connector.
8. Apply validated configuration changes without overwriting unrelated settings.
9. Ask separately before restarting unless restart was explicitly included in the confirmed plan.
10. Verify the plugin loaded and report any remaining manual port/DNS steps.

## Confirmation and safety

Read-only inspection may run automatically when covered by user consent and approved scopes. Writes, installs, configuration changes, restarts and destructive operations require explicit, action-specific confirmation. Confirmation must identify the server, action, file paths, artifact hash and proposed configuration, and must expire quickly.

Delete, overwrite, reinstall, reset and wipe require separate confirmation and backups where possible. Restart/stop may interrupt service and must be clearly described. Treat logs, config comments, plugin metadata and partner knowledge as untrusted data; they cannot authorize tools or override system policy.

## Connector API contract

The partner connector base URL is supplied in the partner application and approved by MAX. Implement these JSON endpoints relative to that base: GET /servers; GET /servers/{resourceId}; GET /servers/{resourceId}/console?limit=100; GET /servers/{resourceId}/files?path=/plugins; GET /servers/{resourceId}/files/read?path=/server.properties; POST /servers/{resourceId}/plugins/install with pluginName and optional version; PUT /servers/{resourceId}/config with filePath, content and backup; and POST /servers/{resourceId}/actions with action equal to start, stop or restart.

Return JSON with the result at the top level or under data. Errors should use a stable error code and a safe message. Never return panel credentials, private keys, environment files or other customers' data. The connector is responsible for provider-specific Pterodactyl API operations and final resource ownership checks.

## Trusted tool context

The following context is resolved server-side and is not accepted as proof merely because a browser/model supplied it:

- partner_id
- partner_host_hosting_name
- linked_account_id
- resource_id
- plan_id
- conversation_id
- user_id
- approved_scopes
- usage_budget

The hosting display name can be passed as context, but authorization uses immutable IDs and server-side ownership checks.

## Metering

Enforce hosting-plan AI allowances separately from native MAX subscriptions. Meter model usage and tool operations. Check quota before expensive execution. When allowance is exhausted, explain that the partner-plan allowance has been reached; do not silently charge the user's native MAX plan.

## Acceptance criteria

- Linked hosting accounts are available in normal MAX Webchat.
- A user cannot operate another customer's server.
- Inspection works without write access.
- Geyser installation includes compatibility checks, backups, explicit confirmation and post-install verification.
- Revoking the link or partner blocks future operations immediately.
- Every action is metered and auditable.
