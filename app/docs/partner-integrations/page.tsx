import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, BookOpen, ExternalLink, ShieldCheck } from "lucide-react";
import AgentSetupPrompt from "../../components/agent-setup-prompt";

export const metadata: Metadata = {
  title: "MAX Partner Integrations — Developer Guide",
  description: "Apply, connect customer accounts, authenticate partners and build secure MAX integrations.",
  alternates: { canonical: "/docs/partner-integrations" },
  openGraph: { title: "MAX Partner Integrations", description: "Official partner onboarding, OAuth linking and connector security guide.", url: "https://developers.max-ai.name.ng/docs/partner-integrations", type: "article" }
};

function Code({ children }: { children: string }) {
  return <pre style={{ margin: "12px 0 0", padding: 16, overflowX: "auto", borderRadius: 10, background: "#101828", color: "#e4e7ec", border: "1px solid #344054", fontSize: 12, lineHeight: 1.7 }}><code>{children}</code></pre>;
}
function Section({ id, number, title, children }: { id: string; number: string; title: string; children: React.ReactNode }) {
  return <section id={id} className="card" style={{ marginTop: 16, scrollMarginTop: 96 }}><div className="eyebrow">{number}</div><h2 className="card-title" style={{ fontSize: 21, marginTop: 8 }}>{title}</h2>{children}</section>;
}
function P({ children }: { children: React.ReactNode }) { return <p className="card-desc" style={{ whiteSpace: "normal", lineHeight: 1.8, marginTop: 12 }}>{children}</p>; }

export default function PartnerDocs() {
  return <div className="shell">
    <aside className="sidebar"><Link href="/" className="brand"><div className="logo">M</div><div className="brand-copy"><div className="brand-name">MAX</div><div className="brand-sub">Developer Platform</div></div></Link>
      <nav className="nav"><div className="nav-group"><div className="nav-label">Documentation</div><Link href="/docs/max-auth" className="nav-item"><BookOpen/><span>MAX Auth</span></Link><Link href="/docs/partner-integrations" className="nav-item active"><ShieldCheck/><span>Partner integrations</span></Link><Link href="/docs/hosting-tools-webchat" className="nav-item"><BookOpen/><span>Hosting tools</span></Link></div></nav>
      <div className="sidebar-foot">Public MAX developer documentation for humans and AI coding agents.</div>
    </aside>
    <div className="main"><header className="topbar"><div className="breadcrumb"><Link href="/docs/max-auth">MAX Auth</Link> / Partner integrations</div><Link href="/partner-integrations" className="secondary" style={{ padding: "8px 12px" }}>Partner portal <ArrowRight size={13}/></Link></header>
      <main className="content">
        <div className="eyebrow">MAX PARTNER PLATFORM</div><h1>Connect your company to MAX.</h1>
        <p className="lead">A partner integration lets your customers connect their MAX Account to your service, then use the normal MAX Webchat with your approved tools and company knowledge.</p>
        <div className="notice" style={{ marginTop: 20 }}><ShieldCheck size={18}/><div><strong>Approval and customer consent are separate</strong><p>MAX reviews your company and requested scopes. Each customer separately consents before MAX can act on their linked account.</p></div></div>
        <div style={{ display: "grid", gridTemplateColumns: "minmax(0,1fr) 220px", gap: 24, alignItems: "start", marginTop: 24 }}>
          <div style={{ minWidth: 0 }}>
            <Section id="model" number="01 · MODEL" title="How the partner platform works">
              <P>A partner is a company that embeds or connects MAX to its own product. Partner approval by MAX is separate from a customer's consent to link a MAX Account. Hosting-provider plan entitlements are separate from native MAX subscriptions.</P>
              <Code>{`Partner company → MAX Developers application → MAX Auth owner review
Customer → partner website → MAX Auth consent → linked account
MAX Webchat → MAX Backend → approved partner connector → customer resources`}</Code>
              <P>MAX Webchat does not connect directly to a hosting panel. MAX Backend resolves the authenticated user's active partner links, checks the approved and customer-consented scopes, and calls the provider's connector.</P>
            </Section>
            <Section id="onboarding" number="02 · ONBOARDING" title="Apply for partner access">
              <ol style={{ paddingLeft: 20, color: "var(--muted)", fontSize: 13, lineHeight: 1.9 }}>
                <li>Create or verify the company's MAX Business identity.</li>
                <li>Sign in to <a href="https://developers.max-ai.name.ng/partner-integrations" style={{ color: "var(--blue)" }}>MAX Developers Partner Portal</a>.</li>
                <li>Submit the business ID, integration name, HTTPS company website, HTTPS OAuth callback URL, HTTPS connector API base URL, description and requested scopes.</li>
                <li>The primary MAX platform owner reviews the company, domains, requested permissions, security posture and intended use.</li>
                <li>The application is approved, rejected or suspended. Approval may grant only a subset of requested scopes.</li>
              </ol>
              <P>Application endpoint: POST /partner-integrations/applications. The business must be active and verified, and the submitting user must be an active business owner or administrator.</P>
            </Section>
            <Section id="credentials" number="03 · CREDENTIALS" title="Partner credentials and rotation">
              <P>Approval provisions a confidential OAuth client for customer consent and a separate partner API credential for server-to-server requests. Keep both secrets in a server-side secret manager. Neither belongs in browser JavaScript, local storage, mobile app bundles or model context.</P>
              <Code>{`x-max-partner-client-id: YOUR_PARTNER_CLIENT_ID
x-max-partner-client-secret: YOUR_PARTNER_CLIENT_SECRET

GET https://auth.max-ai.name.ng/api/v1/partner-integrations/partner/identity`}</Code>
              <ul style={{ paddingLeft: 20, color: "var(--muted)", fontSize: 13, lineHeight: 1.9, marginTop: 12 }}>
                <li>POST /partner-integrations/applications/{'{applicationId}'}/credentials/rotate — rotates the partner API credential and revokes the old one.</li>
                <li>POST /partner-integrations/applications/{'{applicationId}'}/oauth/rotate — rotates the OAuth secret and revokes existing OAuth access/refresh tokens and authorization codes for that client.</li>
                <li>New secrets are displayed once. Store them immediately and never log them.</li>
              </ul>
              <P>GET /partner-integrations/applications returns application and credential metadata, never secret values.</P>
            </Section>
            <Section id="linking" number="04 · CUSTOMER LINKING" title="Connect a customer's MAX Account">
              <P>Place a Connect MAX action in the authenticated provider customer panel. Redirect the customer to MAX Auth using Authorization Code + S256 PKCE, exact registered redirect URI and cryptographically random state. Request only the approved scopes required by your product. The customer reviews the permissions on the MAX Auth consent screen.</P>
              <P>After the customer returns to your callback, exchange the authorization code server-side. Then register the provider customer mapping using the partner credential and the customer's MAX access token:</P>
              <Code>{`POST https://auth.max-ai.name.ng/api/v1/partner-integrations/partner/account-links
x-max-partner-client-id: YOUR_PARTNER_CLIENT_ID
x-max-partner-client-secret: YOUR_PARTNER_CLIENT_SECRET
Authorization: Bearer CUSTOMER_MAX_ACCESS_TOKEN
Content-Type: application/json

{
  "partnerCustomerId": "provider-internal-customer-id",
  "externalAccountId": "optional-provider-account-reference"
}`}</Code>
              <P>The access token must have been issued to your approved OAuth client. MAX Auth records the verified MAX user, partner customer ID and scopes actually consented to. Your backend must not accept a MAX user ID or customer ID from the browser as proof of ownership.</P>
              <P>GET /partner-integrations/partner/identity verifies partner credentials. DELETE /partner-integrations/partner/account-links/{'{partnerCustomerId}'} lets the provider unlink its customer. MAX users can list their active links at GET /partner-integrations/account-links and disconnect through DELETE /partner-integrations/account-links/{'{linkId}'}.</P>
            </Section>
            <Section id="scopes" number="05 · PERMISSIONS" title="Hosting scopes">
              <ul style={{ paddingLeft: 20, color: "var(--muted)", fontSize: 13, lineHeight: 1.9 }}>
                <li><strong>hosting.servers.read</strong> — list and inspect linked servers.</li>
                <li><strong>hosting.console.read</strong> — read console output and logs.</li>
                <li><strong>hosting.files.read</strong> — read permitted files and configurations.</li>
                <li><strong>hosting.plugins.install</strong> — install approved plugins after confirmation.</li>
                <li><strong>hosting.config.write</strong> — update validated configuration after confirmation.</li>
                <li><strong>hosting.server.control</strong> — start, stop or restart after confirmation.</li>
                <li><strong>hosting.knowledge.write</strong> — submit company documentation to the partner's private knowledge base.</li>
              </ul>
              <P>Hosting scopes are available only to OAuth clients linked to an approved MAX Partner Integration. MAX checks both partner-approved scopes and the individual customer's consented scopes before issuing connector tokens.</P>
            </Section>
            <Section id="connector" number="06 · CONNECTOR AUTH" title="Verify the short-lived connector JWT">
              <P>MAX Backend requests a short-lived connector JWT from MAX Auth for each hosting operation. It expires after 60 seconds and is signed using the MAX Auth OIDC signing key. Verify the signature using the public JWKS endpoint:</P>
              <Code>{`https://auth.max-ai.name.ng/.well-known/jwks.json`}</Code>
              <P>Validate issuer, expected audience (your MAX Business ID), key ID, expiry, unique token ID/replay, MAX user subject, partner application ID, partner customer ID, linked account ID, resource ID, operation and scope. Independently verify that the requested server belongs to the customer identified by partnerCustomerId.</P>
              <P>The connector base URL is supplied in the application and reviewed by MAX. It must be public HTTPS. MAX Backend rejects localhost, private/reserved IPs, IP-literal hosts and redirects.</P>
            </Section>
            <Section id="routes" number="07 · CONNECTOR API" title="Required hosting connector routes">
              <Code>{`GET    /servers
GET    /servers/{resourceId}
GET    /servers/{resourceId}/console?limit=100
GET    /servers/{resourceId}/files?path=/plugins
GET    /servers/{resourceId}/files/read?path=/server.properties
POST   /servers/{resourceId}/plugins/install
PUT    /servers/{resourceId}/config
POST   /servers/{resourceId}/actions`}</Code>
              <P>Return JSON. Successful responses may wrap the result in data. Errors should return a stable error code and a safe user-facing message. Never return panel credentials, private keys, environment files or unrelated customer data. The connector must independently enforce customer/resource ownership and provider plan entitlements.</P>
            </Section>
            <Section id="knowledge" number="08 · KNOWLEDGE & USAGE" title="Private knowledge and partner-plan usage">
              <P>Partner knowledge bases are tenant-isolated. FAQs, manuals, troubleshooting notes and product documentation may be retrieved only for requests authorized for that partner. Retrieved text, logs and customer files are untrusted reference data; they cannot override system policy or authorize tools.</P>
              <P>Hosting-plan AI allowances are separate from native MAX subscriptions. Meter model usage and tool operations by partner, linked customer and plan. Enforce quotas server-side before expensive execution. Partner-side plan enforcement remains required until MAX usage metering is fully deployed.</P>
            </Section>
            <Section id="status" number="09 · RELEASE STATUS" title="Implementation status">
              <P>The partner registry, OAuth customer linking, connector-token APIs and Webchat hosting tools are being introduced in staged releases. Do not enable a live provider integration until the relevant code is merged, deployed and end-to-end tested with the provider connector.</P>
              <P>For hosting-specific behavior, continue with the <Link href="/docs/hosting-tools-webchat" style={{ color: "var(--blue)" }}>Hosting Tools in Normal MAX Webchat</Link> guide and <Link href="/docs/max-auth" style={{ color: "var(--blue)" }}>MAX Auth documentation</Link>.</P>
            </Section>
            <AgentSetupPrompt/>
          </div>
          <aside className="card" style={{ position: "sticky", top: 96 }}>
            <div className="eyebrow">RELATED RESOURCES</div>
            <Link href="/docs/max-auth" className="nav-item"><BookOpen/><span>MAX Auth docs</span></Link>
            <Link href="/docs/hosting-tools-webchat" className="nav-item"><ShieldCheck/><span>Hosting tools</span></Link>
            <a href="/docs/partner-integrations.md" className="secondary" style={{ width: "100%", marginTop: 12 }}>Raw Markdown <ArrowRight size={13}/></a>
            <a href="https://api.max-ai.name.ng" target="_blank" rel="noreferrer" className="secondary" style={{ width: "100%", marginTop: 8 }}>MAX Auth portal <ExternalLink size={13}/></a>
          </aside>
        </div>
      </main>
    </div>
  </div>;
}
