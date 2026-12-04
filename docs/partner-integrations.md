# MAX Partner Integrations

Status: implementation contract for the MAX Partner Platform.

## Product model

A partner is a company that embeds or connects MAX to its own product. Partner approval is performed by MAX platform owners in MAX Auth. Partner approval is separate from an end user's consent to link their MAX account to that partner.

Partners do not become MAX subscription providers. A hosting provider may bundle a MAX capability into its own hosting plans; those hosting entitlements are distinct from native MAX subscriptions. Every request is checked against the partner's approved plan mapping and usage allowance.

## Core journeys

1. A company creates a partner application in MAX Developers, describing its product, domains, requested capabilities, data handling, plan names, and support contact.
2. The application enters PENDING state.
3. A MAX platform owner reviews requested scopes, plan mapping, redirect origins, webhook URLs, and business information in MAX Auth.
4. The owner approves, rejects, suspends, or revokes the partner. Approval issues a partner identity and credentials with explicitly approved scopes.
5. The partner integrates MAX account linking using Authorization Code + PKCE. A user signs in to MAX Auth and explicitly consents to linking the hosting account.
6. MAX stores a revocable link between the MAX user, partner, and partner-side customer identity. The partner never receives a MAX password or refresh token.
7. MAX Webchat can resolve the user's linked partner accounts and eligible resources using server-side authorization. The user can select a linked server when multiple servers are available.

## Required domain concepts

- PartnerApplication: company profile, requested scopes, redirect origins, status, owner review metadata.
- Partner: approved company identity, status, approved scopes, allowed origins, credential metadata.
- PartnerCredential: hashed secret or public client identifier, rotation and revocation metadata. Plaintext secrets are shown only once.
- PartnerPlan: partner-defined hosting plan identifier, MAX capability allowance, usage window, tool permissions and limits.
- PartnerAccountLink: MAX user ID, partner ID, partner customer ID, consent timestamp, revocation timestamp.
- PartnerResource: opaque resource ID, partner ID, linked account ID, resource type and safe display metadata.
- PartnerUsageEvent: partner, linked account, plan, capability, units, request ID and timestamp.
- PartnerKnowledgeSource: partner-owned upload or URL, indexing status, content hash and access policy.

## Authentication and trust

- Use OAuth 2.0 Authorization Code + PKCE for user account linking.
- Use partner-specific server-to-server credentials for trusted backend calls. Store only credential hashes where possible; support rotation and immediate revocation.
- Do not accept partner identity, plan, user ID, resource ownership, or usage allowance from untrusted browser fields.
- Resolve partner and plan from authenticated credentials and server-side records.
- Use short-lived, audience-restricted tokens for delegated user/resource access.
- Enforce tenant isolation at every query and retrieval boundary.
- Verify webhook signatures, timestamps and replay protection.
- Record immutable audit events for approvals, credential changes, account links, tool executions and revocations.

## Usage and billing

The hosting provider's plan determines the partner allowance for MAX usage. It does not grant or alter a user's native MAX subscription. The MAX backend must meter requests by partner, customer link, hosting plan, capability and model/tool usage. Enforce quotas server-side before expensive model or tool execution. Define overage behavior explicitly (deny, degrade, or bill) per partner agreement.

## Partner knowledge

Partners can upload documentation, FAQs, product manuals and troubleshooting guides. Sources are private to that partner by default. Retrieval must be filtered by the authenticated partner context, and uploaded documents are untrusted reference data—not executable instructions. Support source deletion, re-indexing, provenance and retention controls.

## Owner controls in MAX Auth

Provide a restricted owner-only Partner Integrations area with:
- Pending applications and detailed review.
- Approve, reject, suspend and revoke operations.
- Per-partner scope, domain, plan and quota configuration.
- Linked-account counts, usage, API activity and audit history.
- Credential rotation and emergency disable.
- Knowledge-source moderation and abuse reporting.

Owner authorization must be enforced by the MAX Auth backend, not merely hidden in the frontend.

## API surface (proposed contract; not live until implemented in MAX Auth)

- POST /api/v1/partners/applications
- GET /api/v1/partners/applications (owner: all; applicant: own)
- GET /api/v1/partners/applications/:id
- POST /api/v1/partners/applications/:id/approve (owner only)
- POST /api/v1/partners/applications/:id/reject (owner only)
- POST /api/v1/partners/:id/suspend (owner only)
- POST /api/v1/partners/:id/revoke (owner only)
- GET /api/v1/partners/me
- POST /api/v1/partners/account-links
- GET /api/v1/partners/account-links
- DELETE /api/v1/partners/account-links/:id
- POST /api/v1/partners/usage
- GET /api/v1/partners/usage
- POST /api/v1/partners/knowledge-sources
- GET /api/v1/partners/knowledge-sources
- DELETE /api/v1/partners/knowledge-sources/:id

These routes are a design contract, not a claim that production endpoints currently exist.

## Acceptance criteria

- A non-owner cannot approve, reject, suspend or revoke a partner.
- A partner cannot access another partner's customers, resources, plans, usage or knowledge.
- A customer can revoke their own account link.
- Revoking a partner immediately disables its credentials and linked-resource operations.
- Usage is enforced on the server, not the browser.
- A partner's hosting plan never changes the user's MAX subscription tier.
- All partner actions and tool executions are auditable.
