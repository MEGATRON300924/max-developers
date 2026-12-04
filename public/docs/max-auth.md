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

Company integrations must establish explicit customer consent and store the MAX-user-to-company-customer mapping server-side. Customer, partner, hosting account, and resource ownership must be verified server-side. Users must be able to revoke links.

## MAX Partner Integrations

Companies register a verified MAX Business, apply through MAX Developers, request scopes, and wait for platform-owner approval. Hosting providers link a customer's hosting account through the provider's site. MAX Webchat then resolves the linked resources through MAX Backend and an approved partner connector.

Read the partner guide: https://developers.max-ai.name.ng/docs/partner-integrations
Read the hosting tools guide: https://developers.max-ai.name.ng/docs/hosting-tools-webchat

Write operations, plugin installs, config changes, restarts, and destructive actions require explicit confirmation. Do not expose hosting panel credentials or unrestricted shell access to the AI model.

## AI coding agent instructions

Retrieve this file and the linked partner/hosting docs before writing code. Treat them as the integration contract. Do not invent endpoints, scopes, SDKs, environment variables, or response types. If a URL cannot be fetched, report the exact error and try the Markdown source and /llms.txt. Inspect the existing repository, plan the changes, implement tests, and report actual test results. Do not claim success without an end-to-end verification.
