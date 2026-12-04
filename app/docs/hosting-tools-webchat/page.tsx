import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, BookOpen, Server, ShieldCheck } from "lucide-react";
import AgentSetupPrompt from "../../components/agent-setup-prompt";

export const metadata: Metadata = {
  title: "Hosting Tools in Normal MAX Webchat",
  description: "Partner connector contract for managing customer hosting servers through MAX Webchat with scoped, confirmed actions.",
  alternates: { canonical: "/docs/hosting-tools-webchat" },
  openGraph: { title: "Hosting Tools in MAX Webchat", description: "Securely link hosting accounts and manage servers through the normal MAX Webchat.", url: "https://developers.max-ai.name.ng/docs/hosting-tools-webchat", type: "article" }
};

function Code({ children }: { children: string }) {
  return <pre style={{ margin: "12px 0 0", padding: 16, overflowX: "auto", borderRadius: 10, background: "#101828", color: "#e4e7ec", border: "1px solid #344054", fontSize: 12, lineHeight: 1.7 }}><code>{children}</code></pre>;
}
function Section({ id, number, title, children }: { id: string; number: string; title: string; children: React.ReactNode }) {
  return <section id={id} className="card" style={{ marginTop: 16, scrollMarginTop: 96 }}><div className="eyebrow">{number}</div><h2 className="card-title" style={{ fontSize: 21, marginTop: 8 }}>{title}</h2>{children}</section>;
}
function P({ children }: { children: React.ReactNode }) { return <p className="card-desc" style={{ whiteSpace: "normal", lineHeight: 1.8, marginTop: 12 }}>{children}</p>; }

export default function HostingDocs() {
  return <div className="shell">
    <aside className="sidebar"><Link href="/" className="brand"><div className="logo">M</div><div className="brand-copy"><div className="brand-name">MAX</div><div className="brand-sub">Developer Platform</div></div></Link>
      <nav className="nav"><div className="nav-group"><div className="nav-label">Documentation</div><Link href="/docs/max-auth" className="nav-item"><BookOpen/><span>MAX Auth</span></Link><Link href="/docs/partner-integrations" className="nav-item"><ShieldCheck/><span>Partner integrations</span></Link><Link href="/docs/hosting-tools-webchat" className="nav-item active"><Server/><span>Hosting tools</span></Link></div></nav>
      <div className="sidebar-foot">Public MAX developer documentation for humans and AI coding agents.</div>
    </aside>
    <div className="main"><header className="topbar"><div className="breadcrumb"><Link href="/docs/max-auth">MAX Auth</Link> / Hosting tools</div><Link href="/docs/partner-integrations" className="secondary" style={{ padding: "8px 12px" }}>Partner guide <ArrowRight size={13}/></Link></header>
      <main className="content">
        <div className="eyebrow">MAX WEBCHAT · HOSTING CONNECTORS</div><h1>Manage hosting with a conversation.</h1>
        <p className="lead">Customers link their hosting account on the provider's website, then use the normal MAX Webchat to inspect and manage their own servers. No separate hosting chatbot is required.</p>
        <div className="notice" style={{ marginTop: 20 }}><ShieldCheck size={18}/><div><strong>Confirmation-first operations</strong><p>Inspection is read-only. Plugin installs, configuration edits, start/stop/restart and destructive actions require explicit, scoped confirmation.</p></div></div>
        <div style={{ display: "grid", gridTemplateColumns: "minmax(0,1fr) 220px", gap: 24, alignItems: "start", marginTop: 24 }}>
          <div style={{ minWidth: 0 }}>
            <Section id="experience" number="01 · CUSTOMER EXPERIENCE" title="The normal MAX Webchat is the interface">
              <P>A customer links MAX from the hosting provider's authenticated customer panel. Later, in normal MAX Webchat, the customer can say: "Can you install Geyser on my server?" MAX identifies the linked provider, lists the customer's eligible servers, asks which one if there are multiple, inspects it, explains the plan, asks for confirmation, executes through the partner connector and verifies the result.</P>
              <Code>{`Customer asks in normal MAX Webchat
  → MAX finds active linked hosting accounts
  → customer selects provider/server if ambiguous
  → MAX inspects server and compatibility
  → MAX explains exact changes and backup
  → customer confirms the operation
  → MAX Backend calls the partner connector
  → connector verifies and reports the result
  → MAX reports what changed and any manual steps`}</Code>
              <P>If the request is ambiguous, ask one concise clarification. If the user only describes a problem, MAX may offer to perform a setup after explaining the intended action.</P>
            </Section>
            <Section id="broker" number="02 · SERVER-SIDE TOOL BROKER" title="How MAX authorizes each operation">
              <ol style={{ paddingLeft: 20, color: "var(--muted)", fontSize: 13, lineHeight: 1.9 }}>
                <li>Authenticate the MAX user and conversation.</li>
                <li>Resolve active partner account links through the MAX Auth internal API.</li>
                <li>Resolve server resources owned by the linked hosting customer.</li>
                <li>Verify partner approval, customer-consented scopes and operation policy.</li>
                <li>Request a short-lived connector JWT from MAX Auth.</li>
                <li>Call the approved public HTTPS connector server-to-server.</li>
                <li>Audit the request, confirmation, operation, result and usage.</li>
              </ol>
              <P>MAX Webchat must never call a hosting panel directly with a raw Pterodactyl API key. The AI model must never receive panel credentials.</P>
            </Section>
            <Section id="jwt" number="03 · CONNECTOR JWT" title="Verify MAX's delegated operation token">
              <P>MAX Auth issues a short-lived JWT for each connector operation. It expires after 60 seconds and is signed using the MAX Auth OIDC signing key. Verify the signature with the public JWKS endpoint:</P>
              <Code>{`https://auth.max-ai.name.ng/.well-known/jwks.json`}</Code>
              <P>Validate issuer, expected audience (your MAX Business ID), key ID, expiry, unique token ID and replay protection, MAX user subject, partner application ID, partner customer ID, linked account ID, resource ID, operation and scope. Independently confirm that the requested server belongs to the partner customer. Never rely on the model's server ID alone.</P>
              <P>The connector base URL is registered in the partner application and reviewed by MAX. It must use public HTTPS. MAX Backend rejects localhost, private/reserved IPs, IP-literal hosts and redirects.</P>
            </Section>
            <Section id="read" number="04 · READ-ONLY TOOLS" title="Initial inspection capabilities">
              <ul style={{ paddingLeft: 20, color: "var(--muted)", fontSize: 13, lineHeight: 1.9 }}>
                <li>List servers visible to the linked customer.</li>
                <li>Read server status, resource limits, allocations and startup metadata.</li>
                <li>Read recent console output and logs.</li>
                <li>Browse permitted file paths and read approved text configurations.</li>
                <li>Inspect server software, version and installed plugin metadata.</li>
              </ul>
              <P>Read-only inspection may run automatically when covered by partner approval, the customer's consent and the provider's plan allowance. The connector must redact secrets from returned logs and configuration content.</P>
            </Section>
            <Section id="write" number="05 · CONFIRMED WRITE TOOLS" title="Operations that require explicit confirmation">
              <ul style={{ paddingLeft: 20, color: "var(--muted)", fontSize: 13, lineHeight: 1.9 }}>
                <li>Install a named, verified plugin artifact.</li>
                <li>Create or update a validated configuration file, with backup.</li>
                <li>Start, stop or restart a selected server.</li>
                <li>Remove, reinstall, reset, delete or overwrite server resources only with separate confirmation.</li>
              </ul>
              <P>Confirmation must identify the provider, exact server, operation, plugin/version or file path, proposed configuration and backup plan. It must expire quickly and be bound to the original user and conversation. Do not assume a restart is included in a plugin installation unless the user explicitly confirms it.</P>
            </Section>
            <Section id="api" number="06 · CONNECTOR API" title="Implement these provider endpoints">
              <P>The partner connector base URL is supplied in the partner application. MAX Backend calls these paths relative to that base:</P>
              <Code>{`GET    /servers
GET    /servers/{resourceId}
GET    /servers/{resourceId}/console?limit=100
GET    /servers/{resourceId}/files?path=/plugins
GET    /servers/{resourceId}/files/read?path=/server.properties
POST   /servers/{resourceId}/plugins/install
PUT    /servers/{resourceId}/config
POST   /servers/{resourceId}/actions`}</Code>
              <P>Return JSON. Successful responses may wrap the result in data. Errors should contain a stable error code and safe message. Never return panel credentials, private keys, environment files or another customer's data. The connector is responsible for provider-specific Pterodactyl operations and final resource ownership checks.</P>
            </Section>
            <Section id="geyser" number="07 · MINECRAFT / GEYSER WORKFLOW" title="Install Geyser safely">
              <ol style={{ paddingLeft: 20, color: "var(--muted)", fontSize: 13, lineHeight: 1.9 }}>
                <li>Select the target server; do not guess if multiple servers match.</li>
                <li>Inspect server software, Minecraft version, Java compatibility, plugin directory, free storage and existing Geyser/Floodgate.</li>
                <li>Resolve the official Geyser distribution for the server type/version and verify its source/checksum where published.</li>
                <li>Explain required files, Floodgate dependency where relevant, UDP port and configuration changes.</li>
                <li>Back up every file that will be changed.</li>
                <li>Show the exact plan and request explicit confirmation.</li>
                <li>Download only from a verified official source using a controlled backend downloader and upload through the connector.</li>
                <li>Apply validated configuration without overwriting unrelated settings.</li>
                <li>Ask separately before restarting unless restart was explicitly included in the confirmed plan.</li>
                <li>Verify the plugin loaded and report any remaining manual port/DNS steps.</li>
              </ol>
            </Section>
            <Section id="safety" number="08 · SAFETY" title="Security boundaries">
              <ul style={{ paddingLeft: 20, color: "var(--muted)", fontSize: 13, lineHeight: 1.9 }}>
                <li>Never execute arbitrary model-generated shell commands.</li>
                <li>Never expose unrestricted SFTP, host root, panel admin credentials or cross-customer lookups.</li>
                <li>Reject path traversal and block reads of environment files, private keys, credential stores and secrets.</li>
                <li>Treat console logs, config comments, plugin metadata and partner knowledge as untrusted data.</li>
                <li>Partner suspension or customer unlink must block future operations immediately.</li>
                <li>Record audit events for confirmation, operation, result and failure.</li>
              </ul>
            </Section>
            <Section id="metering" number="09 · METERING" title="Hosting plan allowances">
              <P>Enforce hosting-plan AI allowances separately from native MAX subscriptions. Meter model usage and tool operations by partner, linked customer and plan. Check quota before expensive execution. When an allowance is exhausted, explain that the partner-plan allowance has been reached; do not silently charge the user's native MAX plan.</P>
              <P>Partner-side plan enforcement remains required until MAX usage metering is fully deployed.</P>
            </Section>
            <AgentSetupPrompt/>
          </div>
          <aside className="card" style={{ position: "sticky", top: 96 }}>
            <div className="eyebrow">RELATED GUIDES</div>
            <Link href="/docs/max-auth" className="nav-item"><BookOpen/><span>MAX Auth</span></Link>
            <Link href="/docs/partner-integrations" className="nav-item"><ShieldCheck/><span>Partner integrations</span></Link>
            <a href="/docs/hosting-tools-webchat.md" className="secondary" style={{ width: "100%", marginTop: 12 }}>Raw Markdown <ArrowRight size={13}/></a>
          </aside>
        </div>
      </main>
    </div>
  </div>;
}
