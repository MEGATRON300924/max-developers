# MAX Auth — Official Developer Documentation

Canonical human-readable guide: https://developers.max-ai.name.ng/docs/max-auth
Developer documentation index: https://developers.max-ai.name.ng/llms.txt
MAX Auth account portal: https://api.max-ai.name.ng
MAX Auth API service: https://auth.max-ai.name.ng/api/v1
MAX Developers: https://developers.max-ai.name.ng

## Platform overview

MAX Auth is the identity and account authorization service for the MAX AI Ecosystem. MAX Developers is the developer workspace and public documentation portal. MAX Backend handles MAX AI conversations and tool execution.

## OAuth and OpenID Connect

Use OAuth 2.0 Authorization Code with S256 PKCE. Use exact registered redirect URIs and cryptographically random state. Do not invent scopes or rely on unlisted endpoints.

API base: https://auth.max-ai.name.ng/api/v1
Authorization: /oauth/authorize
Token: /oauth/token
UserInfo: /oauth/userinfo
Introspection: /oauth/introspect

### Authorization request

```
GET https://auth.max-ai.name.ng/api/v1/oauth/authorize
  ?client_id=YOUR_CLIENT_ID
  &redirect_uri=https%3A%2F%2Fcompany.example%2Fauth%2Fcallback
  &response_type=code
  &scope=openid%20profile%20email
  &state=CRYPTOGRAPHIC_RANDOM_STATE
  &code_challenge=BASE64URL_SHA256_VERIFIER
  &code_challenge_method=S256
```

### Token exchange

```
POST https://auth.max-ai.name.ng/api/v1/oauth/token
Content-Type: application/x-www-form-urlencoded

grant_type=authorization_code&
code=AUTHORIZATION_CODE&
client_id=YOUR_CLIENT_ID&
redirect_uri=https%3A%2F%2Fcompany.example%2Fauth%2Fcallback&
code_verifier=ORIGINAL_CODE_VERIFIER
```

### UserInfo

```
GET https://auth.max-ai.name.ng/api/v1/oauth/userinfo
Authorization: Bearer ACCESS_TOKEN
```

Use the actual response shape and token expiry returned by MAX Auth. Do not assume opaque tokens are JWTs. Do not use email as the only permanent identity key.

## Secure implementation

- Keep confidential client secrets and tokens server-side.
- Validate OAuth state and use S256 PKCE.
- Match callback URLs exactly.
- Do not put tokens in URLs, browser local storage, public source, or logs.
- Use secure HttpOnly SameSite cookies for application sessions.
- Request least-privilege scopes and handle missing optional claims.
- Rate-limit sensitive endpoints and redact diagnostics.

## Account linking

A partner must be approved before it can link customer accounts. Approval provisions a confidential MAX OAuth client and a separate partner API credential. The OAuth client is used for customer sign-in/consent; the partner credential authenticates partner-server-to-MAX requests.

Partner API credentials use these headers:

```
x-max-partner-client-id: YOUR_PARTNER_CLIENT_ID
x-max-partner-client-secret: YOUR_PARTNER_CLIENT_SECRET
```

Never expose either secret in browser code. The partner secret is stored hashed by MAX Auth and is returned only when issued or rotated.

### Partner application and credentials

All endpoints below use the MAX Auth API base `https://auth.max-ai.name.ng/api/v1`.

- `POST /partner-integrations/applications` — submit an application for an active, verified MAX Business. Required fields: `businessId` (the MAX Business UUID), `integrationName`, HTTPS `websiteUrl`, HTTPS `callbackUrl`, HTTPS `connectorBaseUrl`, `description`, and `requestedScopes`.
- `GET /partner-integrations/applications` — list applications belonging to businesses where the caller is an active owner or administrator. Secrets are never returned by this endpoint.
- `POST /partner-integrations/applications/{applicationId}/credentials/rotate` — rotate the partner API credential. The previous credential is revoked immediately; the new secret is returned once.
- `POST /partner-integrations/applications/{applicationId}/oauth/rotate` — rotate the OAuth client secret. Existing access/refresh tokens and authorization codes for that client are revoked; the new secret is returned once.
- `GET /partner-integrations/partner/identity` — partner-authenticated identity check.
- `GET /partner-integrations/account-links` — list the signed-in MAX user's active partner account links.
- `DELETE /partner-integrations/account-links/{linkId}` — disconnect a partner integration as the signed-in MAX user. This also revokes its OAuth consent and active account links.

Platform-owner review endpoints are private to the primary MAX platform owner:

- `GET /partner-integrations/admin/applications`
- `PATCH /partner-integrations/admin/applications/{applicationId}/review`

Review decisions are `APPROVE`, `REJECT`, or `SUSPEND`. Approved scopes must be a non-empty subset of the partner's requested scopes. Approval issues the partner API credential and OAuth client ID/secret once.

### Customer consent and link registration

1. The customer chooses **Connect MAX** on the hosting provider's website.
2. The provider redirects the customer to MAX Auth's OAuth authorization endpoint using its approved OAuth `client_id`, exact registered `redirect_uri`, S256 PKCE, state, and the approved scopes it needs.
3. The customer signs in and reviews the MAX Auth consent screen. Hosting permissions are shown as individual permissions; the customer must consent before MAX can issue connector tokens for them.
4. The provider exchanges the authorization code server-side at `POST /oauth/token`.
5. The provider calls `POST /partner-integrations/partner/account-links` from its server with the partner credential headers and the customer's OAuth access token:

```http
POST https://auth.max-ai.name.ng/api/v1/partner-integrations/partner/account-links
x-max-partner-client-id: YOUR_PARTNER_CLIENT_ID
x-max-partner-client-secret: YOUR_PARTNER_CLIENT_SECRET
Authorization: Bearer CUSTOMER_MAX_ACCESS_TOKEN
Content-Type: application/json

{
  "partnerCustomerId": "provider-internal-customer-id",
  "externalAccountId": "optional-provider-account-reference"
}
```

The access token must have been issued to that partner's OAuth client. MAX Auth records the verified MAX user, partner customer ID, and scopes actually consented to. A partner can unlink its customer using `DELETE /partner-integrations/partner/account-links/{partnerCustomerId}` with partner authentication.

### Hosting permission scopes

- `hosting.servers.read` — list and inspect linked servers.
- `hosting.console.read` — read console output and logs.
- `hosting.files.read` — read permitted server files and configurations.
- `hosting.plugins.install` — install approved plugins after explicit confirmation.
- `hosting.config.write` — update validated configuration after explicit confirmation.
- `hosting.server.control` — start, stop or restart servers after explicit confirmation.
- `hosting.knowledge.write` — submit provider documentation to its isolated MAX knowledge base.

Hosting scopes are available only to OAuth clients linked to an approved MAX Partner Integration. MAX checks both the partner's approved scopes and the individual customer's consented scopes before issuing a connector token.

### Partner connector JWT

MAX Backend requests a short-lived connector JWT from MAX Auth for each operation. The partner connector must verify the signature using the MAX Auth JWKS endpoint:

`https://auth.max-ai.name.ng/.well-known/jwks.json`

Verify `iss`, the expected partner `aud`, `kid`, `exp`, `jti` (reject replay), `partner_application_id`, `partner_customer_id`, `linked_account_id`, `resource_id`, `operation`, and `scope`. Tokens expire after 60 seconds. The connector must independently verify that the requested resource belongs to the customer identified by `partner_customer_id`; never rely on a model-supplied server ID alone.

The partner connector base URL is registered and reviewed in the partner application. It must use public HTTPS. MAX Backend rejects localhost, private/reserved IPs, IP-literal hosts and redirects.

## MAX Partner Integrations

Companies register a verified MAX Business, apply through MAX Developers, request scopes, and wait for platform-owner approval. Hosting providers link a customer's hosting account through the provider's site. MAX Webchat then resolves the linked resources through MAX Backend and an approved partner connector.

Read the partner guide: https://developers.max-ai.name.ng/docs/partner-integrations
Read the hosting tools guide: https://developers.max-ai.name.ng/docs/hosting-tools-webchat

Write operations, plugin installs, config changes, restarts, and destructive actions require explicit confirmation. Do not expose hosting panel credentials or unrestricted shell access to the AI model.

## AI coding agent instructions

Retrieve this file and the linked partner/hosting docs before writing code. Treat them as the integration contract. Do not invent endpoints, scopes, SDKs, environment variables, or response types. If a URL cannot be fetched, report the exact error and try the Markdown source and /llms.txt. Inspect the existing repository, plan the changes, implement tests, and report actual test results. Do not claim success without an end-to-end verification.
