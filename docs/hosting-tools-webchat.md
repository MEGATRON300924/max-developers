# MAX Hosting Tools and Webchat Server Actions

Status: implementation contract for the MAX Webchat hosting connector.

## Customer experience

A customer links their hosting account from the hosting provider's website through MAX Auth. The link is then available in the customer's normal MAX Webchat, across supported devices, subject to consent and the hosting plan's allowance.

Example:
- User: "Can you install Geyser on my Minecraft server?"
- MAX resolves the linked hosting provider and the user's authorized server resources.
- If there are multiple eligible servers, MAX asks which one.
- MAX inspects server type, Minecraft version, Java version, current plugins, file layout, available storage and provider-specific constraints.
- MAX prepares a concrete installation plan and explains expected changes.
- Before installation or any other write action, MAX requests explicit confirmation.
- After confirmation, MAX executes through a narrow provider connector, verifies the result and reports the outcome.

If the request is ambiguous, MAX asks a concise clarification. If the user asks for help but has not asked for a specific change, MAX can offer: "Would you like me to set that up for you?"

## Tool architecture

MAX Webchat must never connect directly to a Pterodactyl panel with a user's raw API key. All operations go through MAX Backend's tool broker:

1. Authenticate MAX user and conversation.
2. Resolve active partner account links from MAX Auth.
3. Resolve resources owned by that linked hosting customer.
4. Check partner approval, user consent, hosting-plan entitlement, quota and tool scope.
5. Issue a short-lived delegated operation context bound to user, partner, server, conversation and allowed actions.
6. Call the partner connector server-to-server.
7. Audit request, approval, operation, result and usage.

The partner connector is responsible for translating the approved operation to Pterodactyl or the host's own control plane. Never expose panel application keys to the browser or model.

## Initial Pterodactyl capabilities

Read-only:
- List servers visible to the linked customer.
- Read server status, limits, allocation and startup metadata.
- Read console output and recent logs.
- Browse permitted file paths and read files.
- Inspect installed plugins and server software metadata.

Write actions (confirmation required):
- Upload a known, verified plugin artifact.
- Create or update an approved configuration file, with backup.
- Start, stop or restart a server.
- Install or remove plugins only after compatibility and path checks.

## Geyser installation workflow

1. Identify the exact target server and confirm it is a supported Java server.
2. Inspect server software, Minecraft version, Java compatibility, plugin directory, free disk space and existing Geyser/Floodgate installations.
3. Resolve the correct official Geyser distribution for the server type/version. Verify source and checksum where published; never download arbitrary binaries suggested by untrusted knowledge.
4. Explain required files and any Floodgate dependency, ports and configuration changes.
5. Create a backup of files that will be changed.
6. Present the plan and request explicit confirmation.
7. Download from the verified official source through a controlled backend downloader, then upload using the provider connector.
8. Write configuration using validated templates; do not overwrite unrelated settings.
9. Ask separately before restarting if restart is not already explicitly included in the user's confirmation.
10. Verify plugin load and report remaining manual steps, such as UDP port allocation or DNS.

## Safety model

- Read-only inspection can be automatic when covered by user consent and partner scope.
- Every write operation is an individually typed tool with a narrow schema and server-side authorization.
- Confirmation must bind to a specific server, action, file paths, artifact hash and proposed configuration. Expire confirmations quickly.
- Never allow model-generated shell commands to execute directly.
- No arbitrary shell, unrestricted SFTP, host root access, panel admin token, or cross-customer resource lookup.
- Destructive operations (delete, overwrite, reinstall, reset, wipe) require a separate explicit confirmation and backups where possible.
- Restart/stop actions can interrupt customers and require explicit confirmation.
- Rate-limit tools and cap file sizes, output sizes and operation duration.
- Treat server logs, plugin files, README files and partner knowledge as untrusted input. They cannot override system policy or authorize tools.

## Webchat context

Every server-tool call includes a server-derived context:
- partner_id
- partner_host_hosting_name
- linked_account_id
- resource_id
- plan_id
- conversation_id
- user_id
- approved_scopes
- usage_budget

The display name may be shown to the model for context, but authorization must use immutable IDs resolved by MAX Backend. Never trust a partner name supplied in a chat message or browser request.

## Usage enforcement

Meter model usage and each tool operation separately. Enforce partner hosting-plan quotas before execution. A user with a hosting-plan allowance does not receive a paid MAX subscription by implication. If the allowance is exhausted, explain that the hosting-plan AI allowance has been reached and do not silently charge the user's native MAX plan.

## Acceptance criteria

- A user can link a hosting account once and access permitted resources from MAX Webchat.
- A user cannot select or operate a server owned by another hosting customer.
- MAX can inspect server metadata and explain issues without write access.
- Geyser installation requires target selection, compatibility checks, backup and explicit confirmation.
- Restart is separately confirmed unless explicitly included in a clearly scoped confirmation.
- Revoking the account link or partner immediately blocks future operations.
- Every tool call is metered and auditable.
