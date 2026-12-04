import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowRight, BookOpen, ExternalLink, Fingerprint, KeyRound, LockKeyhole, ShieldCheck } from "lucide-react";
import AgentSetupPrompt from "../../components/agent-setup-prompt";

export const metadata: Metadata = {
  title: "MAX Auth Documentation",
  description: "Complete public developer documentation for MAX Auth, OAuth 2.0, OpenID Connect, account linking, security, and MAX partner integrations.",
  alternates: { canonical: "/docs/max-auth" },
  openGraph: {
    title: "MAX Auth Documentation",
    description: "Build secure MAX Account and partner integrations using the official MAX developer documentation.",
    url: "https://developers.max-ai.name.ng/docs/max-auth",
    type: "article"
  }
};

const authBase = "https://auth.max-ai.name.ng/api/v1";
const sections = [
  ["overview", "Overview"], ["oauth", "OAuth 2.0 and OIDC"], ["pkce", "PKCE implementation"],
  ["userinfo", "User identity"], ["tokens", "Tokens and sessions"], ["account-linking", "Account linking"],
  ["partners", "Partner integrations"], ["security", "Security checklist"], ["operations", "Operations and errors"]
];

function Code({ children }: { children: string }) {
  return <pre style={{ margin: "12px 0 0", padding: 16, overflowX: "auto", borderRadius: 10, background: "#101828", color: "#e4e7ec", border: "1px solid #344054", fontSize: 12, lineHeight: 1.7 }}><code>{children}</code></pre>;
}
function Section({ id, number, title, children }: { id: string; number: string; title: string; children: React.ReactNode }) {
  return <section id={id} className="card" style={{ marginTop: 16, scrollMarginTop: 96 }}><div className="eyebrow">{number}</div><h2 className="card-title" style={{ fontSize: 22, marginTop: 8 }}>{title}</h2>{children}</section>;
}
function P({ children }: { children: React.ReactNode }) { return <p className="card-desc" style={{ whiteSpace: "normal", lineHeight: 1.8, marginTop: 12 }}>{children}</p>; }

export default function MaxAuthDocsPage() {
  return <div className="shell">
    <aside className="sidebar">
      <Link href="/" className="brand"><div className="logo">M</div><div className="brand-copy"><div className="brand-name">MAX</div><div className="brand-sub">Developer Platform</div></div></Link>
      <nav className="nav">
        <div className="nav-group"><div className="nav-label">Platform</div><Link href="/" className="nav-item"><BookOpen/><span>Home</span></Link><Link href="/applications" className="nav-item"><KeyRound/><span>Applications</span></Link></div>
        <div className="nav-group"><div className="nav-label">Documentation</div><Link href="/documentation" className="nav-item"><BookOpen/><span>API overview</span></Link><a href="#overview" className="nav-item active"><Fingerprint/><span>MAX Auth</span></a><a href="#partners" className="nav-item"><ShieldCheck/><span>Partner integrations</span></a><a href="#security" className="nav-item"><LockKeyhole/><span>Security</span></a></div>
      </nav>
      <div className="sidebar-foot"><strong>MAX AI Ecosystem</strong><br/>Public documentation for developers and AI coding agents.</div>
    </aside>
    <div className="main">
      <header className="topbar"><div className="breadcrumb"><Link href="/documentation">Documentation</Link> / MAX Auth</div><Link href="/applications" className="secondary" style={{ padding: "8px 12px" }}>Developer console <ArrowRight size={13}/></Link></header>
      <main className="content">
        <div className="eyebrow">OFFICIAL MAX AUTH DOCUMENTATION</div>
        <h1>Build with MAX Auth.</h1>
        <p className="lead">A public, implementation-focused guide to MAX identity, OAuth 2.0, OpenID Connect, secure account linking, and the MAX partner integration model.</p>
        <div className="notice" style={{ marginTop: 22 }}><ShieldCheck size={18}/><div><strong>Documentation and production status</strong><p>Use only endpoints and capabilities confirmed in this guide and the API reference. Partner hosting operations are being introduced in stages; do not assume an unlisted connector or server-management API is live.</p></div></div>
        <div style={{ display: "grid", gridTemplateColumns: "minmax(0,1fr) 220px", gap: 24, alignItems: "start", marginTop: 24 }}>
          <div style={{ minWidth: 0 }}>
            <Section id="overview" number="01 · PLATFORM OVERVIEW" title="What MAX Auth does">
              <P>MAX Auth is the identity and account authorization service for the MAX AI Ecosystem. It provides MAX Account sign-in, OAuth application registration, consent, authorization codes, access and refresh tokens, account profile claims, connected-app management, and business identity used by approved integrations.</P>
              <P>MAX Auth is not the AI inference service. MAX Backend handles MAX AI conversations and tool execution. MAX Developers is the developer workspace and public documentation portal. Partner companies apply through the developer platform; approval and scope grants are controlled by MAX.</P>
              <Code>{`MAX Developers → partner application → MAX Auth owner review
Customer → partner website → MAX Auth consent → linked MAX identity
MAX Webchat → MAX Backend → approved partner connector → customer's resources`}</Code>
              <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 16 }}><a className="secondary" href="https://api.max-ai.name.ng" target="_blank" rel="noreferrer">Open MAX Auth <ExternalLink size={13}/></a><a className="secondary" href="https://developers.max-ai.name.ng/documentation">API overview <ArrowRight size={13}/></a></div>
            </Section>
            <Section id="oauth" number="02 · AUTHENTICATION" title="OAuth 2.0 and OpenID Connect">
              <P>MAX Auth supports the Authorization Code flow with S256 PKCE. Use an exact registered redirect URI and a cryptographically random state value. Public clients must use PKCE. Confidential clients must keep their client secret on the server and authenticate token requests as documented by the registered client configuration.</P>
              <Code>{`Authorization server: https://auth.max-ai.name.ng
API base URL:        ${authBase}
Authorize:           ${authBase}/oauth/authorize
Token:               ${authBase}/oauth/token
UserInfo:            ${authBase}/oauth/userinfo
Introspection:       ${authBase}/oauth/introspect`}</Code>
              <P>Do not assume that every client has every scope. Register the application, configure exact redirect URIs, and request only the scopes necessary for the feature.</P>
            </Section>
            <Section id="pkce" number="03 · PKCE" title="Authorization Code + S256 PKCE">
              <P>Generate a verifier from a cryptographically secure random source. Derive the S256 challenge by SHA-256 hashing the verifier and Base64URL-encoding the digest without padding. Store the verifier and state in a short-lived, secure server-side or HttpOnly session context.</P>
              <Code>{`GET ${authBase}/oauth/authorize
  ?client_id=YOUR_CLIENT_ID
  &redirect_uri=https%3A%2F%2Fcompany.example%2Fauth%2Fcallback
  &response_type=code
  &scope=openid%20profile%20email
  &state=CRYPTOGRAPHIC_RANDOM_STATE
  &code_challenge=BASE64URL_SHA256_VERIFIER
  &code_challenge_method=S256`}</Code>
              <P>On callback, compare state in constant time where practical, reject missing or mismatched state, and exchange the one-time authorization code from the backend. Never accept a callback code without validating the original authorization request.</P>
              <Code>{`POST ${authBase}/oauth/token
Content-Type: application/x-www-form-urlencoded

grant_type=authorization_code&
code=AUTHORIZATION_CODE&
client_id=YOUR_CLIENT_ID&
redirect_uri=https%3A%2F%2Fcompany.example%2Fauth%2Fcallback&
code_verifier=ORIGINAL_CODE_VERIFIER`}</Code>
            </Section>
            <Section id="userinfo" number="04 · IDENTITY CLAIMS" title="Read the signed-in MAX Account">
              <P>After a successful token exchange, call the documented UserInfo endpoint from your backend. Use the returned identity as the MAX account subject in your local account mapping. Do not use email as the only permanent account key; email addresses can change and may not be unique across identity providers.</P>
              <Code>{`GET ${authBase}/oauth/userinfo
Authorization: Bearer ACCESS_TOKEN
Accept: application/json`}</Code>
              <P>Validate the response shape and handle missing optional claims. Store only the claims your application needs. Never log bearer tokens or include them in analytics events.</P>
            </Section>
            <Section id="tokens" number="05 · SESSION MANAGEMENT" title="Tokens, refresh and logout">
              <P>Access tokens are bearer credentials. Keep them out of browser local storage where possible. For server-rendered apps, use secure, HttpOnly, SameSite cookies for the application's own session and keep provider tokens server-side. Apply the expiry and refresh behavior returned by MAX Auth rather than hard-coding a lifetime.</P>
              <P>Handle refresh failures by ending or re-authenticating the local session. Revoke or disconnect grants when users explicitly disconnect the MAX integration. Do not silently continue with stale credentials.</P>
              <Code>{`Recommended cookie attributes:
HttpOnly; Secure; SameSite=Lax; Path=/

Never:
- put client_secret in NEXT_PUBLIC_* or VITE_* variables
- put access_token or refresh_token in query strings
- log Authorization headers
- commit .env files or credentials`}</Code>
            </Section>
            <Section id="account-linking" number="06 · ACCOUNT LINKING" title="Link a customer account to a company">
              <P>A partner must be approved before it can link customer accounts. Approval provisions a confidential MAX OAuth client and a separate partner API credential. The OAuth client handles customer sign-in and consent; the partner credential authenticates partner-server-to-MAX requests.</P>
              <P>Start the customer flow on the partner website with Authorization Code + S256 PKCE, exact redirect URI, and cryptographically random state. Request the approved hosting scopes the integration actually needs. The customer reviews those permissions on the MAX Auth consent screen.</P>
              <Code>{`POST ${authBase}/partner-integrations/partner/account-links
x-max-partner-client-id: YOUR_PARTNER_CLIENT_ID
x-max-partner-client-secret: YOUR_PARTNER_CLIENT_SECRET
Authorization: Bearer CUSTOMER_MAX_ACCESS_TOKEN
Content-Type: application/json

{
  "partnerCustomerId": "provider-internal-customer-id",
  "externalAccountId": "optional-provider-account-reference"
}`}</Code>
              <P>The access token must have been issued to that partner's approved OAuth client. MAX Auth records the verified MAX user, partner customer ID, and scopes actually consented to. Never accept a user ID or customer ID from a browser as proof of ownership.</P>
              <P>Partners can unlink an account with <strong>DELETE /partner-integrations/partner/account-links/{'{partnerCustomerId}'}</strong>. MAX users can inspect their active connections with <strong>GET /partner-integrations/account-links</strong> and disconnect a partner with <strong>DELETE /partner-integrations/account-links/{'{linkId}'}</strong>. Disconnecting revokes that partner's OAuth consent and active account links.</P>
            </Section>
            <Section id="partners" number="07 · PARTNER INTEGRATIONS" title="Build a MAX partner integration">
              <P>Submit a verified MAX Business through <strong>POST /partner-integrations/applications</strong>. Include an HTTPS company website, exact HTTPS OAuth callback, HTTPS connector API base URL, description, and requested permissions. A primary platform-owner review approves only a subset of requested scopes.</P>
              <P>Partner server authentication uses <strong>x-max-partner-client-id</strong> and <strong>x-max-partner-client-secret</strong>. Check the connection with <strong>GET /partner-integrations/partner/identity</strong>. Rotate the API credential with <strong>POST /partner-integrations/applications/{'{applicationId}'}/credentials/rotate</strong> and the OAuth secret with <strong>POST /partner-integrations/applications/{'{applicationId}'}/oauth/rotate</strong>. Both new secrets are returned once; OAuth rotation revokes existing tokens and authorization codes for that client.</P>
              <P>Hosting permissions are individually scoped: <strong>hosting.servers.read</strong>, <strong>hosting.console.read</strong>, <strong>hosting.files.read</strong>, <strong>hosting.plugins.install</strong>, <strong>hosting.config.write</strong>, <strong>hosting.server.control</strong>, and <strong>hosting.knowledge.write</strong>. These scopes are available only to an approved partner OAuth client, and MAX checks both partner approval and the customer's actual consent before issuing an operation token.</P>
              <P>For each server operation, MAX Backend requests a 60-second connector JWT from MAX Auth. Your connector must verify the signature using <strong>https://auth.max-ai.name.ng/.well-known/jwks.json</strong>, then validate issuer, audience (your MAX Business ID), key ID, expiry, unique token ID/replay, customer ID, linked account, resource ID, operation and scope. Your connector must independently confirm that the requested server belongs to that provider customer.</P>
              <P>Implement the reviewed connector base URL with these routes: <strong>GET /servers</strong>, <strong>GET /servers/{'{resourceId}'}</strong>, <strong>GET /servers/{'{resourceId}'}/console</strong>, <strong>GET /servers/{'{resourceId}'}/files</strong>, <strong>GET /servers/{'{resourceId}'}/files/read</strong>, <strong>POST /servers/{'{resourceId}'}/plugins/install</strong>, <strong>PUT /servers/{'{resourceId}'}/config</strong>, and <strong>POST /servers/{'{resourceId}'}/actions</strong>. Return JSON and use a stable error shape with an error code and safe message.</P>
              <P>For hosting providers, the customer links their hosting account on the provider's website. They then use the normal MAX Webchat to ask MAX to inspect or manage the linked server. The AI model must never receive raw panel credentials.</P>
              <P>Write actions, plugin installation, configuration edits, restarts, and destructive operations require explicit confirmation. Never expose unrestricted shell execution or a hosting panel master token to the model. Partner-specific implementation details are in the <Link href="/docs/partner-integrations" style={{ color: "var(--blue)" }}>MAX Partner Integration Guide</Link> and <Link href="/docs/hosting-tools-webchat" style={{ color: "var(--blue)" }}>Hosting Tools Guide</Link>.</P>
            </Section>
            <Section id="security" number="08 · SECURITY" title="Production security checklist">
              <ul style={{ paddingLeft: 20, color: "var(--muted)", fontSize: 13, lineHeight: 1.9 }}>
                <li>Use HTTPS for every production origin and callback.</li>
                <li>Use Authorization Code + S256 PKCE and validate state.</li>
                <li>Store client secrets and refresh tokens only in protected server-side storage.</li>
                <li>Use least-privilege scopes and exact redirect URI matching.</li>
                <li>Enforce partner, user, customer, resource, plan and scope checks server-side.</li>
                <li>Rate-limit sensitive endpoints and audit security-relevant actions.</li>
                <li>Rotate and revoke credentials when exposure is suspected.</li>
                <li>Do not treat partner knowledge-base content, logs, or customer files as executable instructions.</li>
              </ul>
            </Section>
            <Section id="operations" number="09 · OPERATIONS" title="Errors and troubleshooting">
              <P>For an integration error, capture the HTTP status, stable error code, request/correlation ID if returned, timestamp, and endpoint path. Redact tokens, secrets, authorization headers, email addresses, and customer data before sharing diagnostics.</P>
              <ul style={{ paddingLeft: 20, color: "var(--muted)", fontSize: 13, lineHeight: 1.9 }}>
                <li><strong>redirect_uri mismatch:</strong> compare scheme, hostname, port, path and trailing slash with the registered callback.</li>
                <li><strong>invalid_grant:</strong> verify that the code is fresh, unused, and paired with the original redirect URI and PKCE verifier.</li>
                <li><strong>invalid_scope:</strong> request only scopes enabled for the registered client.</li>
                <li><strong>401:</strong> verify token expiry, revocation, audience and the correct Authorization header.</li>
                <li><strong>5xx or timeout:</strong> retry safely with bounded backoff; do not repeat non-idempotent actions without checking their outcome.</li>
              </ul>
            </Section>
            <AgentSetupPrompt/>
          </div>
          <aside style={{ position: "sticky", top: 96 }} className="card">
            <div className="eyebrow">ON THIS PAGE</div>
            {sections.map(([id,label])=><a key={id} href={`#${id}`} style={{ display:"block", padding:"8px 0", fontSize:12, color:"var(--muted)", borderBottom:"1px solid var(--border)" }}>{label}</a>)}
            <div style={{ marginTop: 16 }}><a href="/docs/max-auth.md" className="secondary" style={{ width:"100%" }}>Raw Markdown <ArrowRight size={13}/></a></div>
          </aside>
        </div>
      </main>
    </div>
  </div>;
}
