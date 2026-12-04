"use client";

import { useMemo, useState } from "react";
import { Check, Copy, Sparkles } from "lucide-react";

const docsUrl = "https://developers.max-ai.name.ng/docs/max-auth";
const rawDocsUrl = "https://developers.max-ai.name.ng/docs/max-auth.md";
const githubRawDocsUrl = "https://raw.githubusercontent.com/MEGATRON300924/max-developers/main/public/docs/max-auth.md";
const llmsUrl = "https://developers.max-ai.name.ng/llms.txt";
const partnerDocsUrl = "https://developers.max-ai.name.ng/docs/partner-integrations";
const partnerRawDocsUrl = "https://raw.githubusercontent.com/MEGATRON300924/max-developers/main/public/docs/partner-integrations.md";
const hostingDocsUrl = "https://developers.max-ai.name.ng/docs/hosting-tools-webchat";
const hostingRawDocsUrl = "https://raw.githubusercontent.com/MEGATRON300924/max-developers/main/public/docs/hosting-tools-webchat.md";

export default function AgentSetupPrompt() {
  const [company, setCompany] = useState("");
  const [website, setWebsite] = useState("");
  const [stack, setStack] = useState("");
  const [goal, setGoal] = useState("Integrate MAX Auth sign-in and account linking into our company application.");
  const [copied, setCopied] = useState(false);

  const prompt = useMemo(() => `You are the senior engineer responsible for integrating the MAX AI Ecosystem into the company application described below.

COMPANY
- Company: ${company.trim() || "[COMPANY NAME]"}
- Website: ${website.trim() || "[COMPANY WEBSITE]"}
- Technology stack: ${stack.trim() || "[DETECT FROM THE REPOSITORY; DO NOT ASSUME]"}
- Goal: ${goal.trim() || "[DESCRIBE THE INTEGRATION]"}

REQUIRED DOCUMENTATION — READ BEFORE WRITING CODE
1. Human-readable MAX Auth guide: ${docsUrl}
2. Markdown source (preferred for coding agents): ${rawDocsUrl}
3. GitHub raw Markdown fallback: ${githubRawDocsUrl}
4. MAX developer documentation index: ${llmsUrl}
5. Partner integrations guide: ${partnerDocsUrl}
6. Partner integrations raw Markdown fallback: ${partnerRawDocsUrl}
7. Hosting tools in normal MAX Webchat: ${hostingDocsUrl}
8. Hosting tools raw Markdown fallback: ${hostingRawDocsUrl}
9. MAX Auth account portal: https://api.max-ai.name.ng
10. MAX Auth API: https://auth.max-ai.name.ng/api/v1
11. MAX Developers: https://developers.max-ai.name.ng

First, fetch and read all three documentation guides. Try the human-readable pages and Markdown endpoints first. If the custom domain cannot be fetched, use the corresponding GitHub raw Markdown links above and read llms.txt to discover the full documentation set. Report the exact URL and retrieval error only if both the public page and its raw GitHub fallback fail. Do not rely on this prompt alone, prior model knowledge, or guessed endpoints. Do not invent API routes, OAuth scopes, SDK methods, environment variables, or response shapes. Treat the published docs as the integration contract and flag any inconsistency you discover.

IMPLEMENTATION REQUIREMENTS
- Inspect the existing repository and identify its framework, runtime, authentication/session design, deployment platform, and test commands before changing files.
- Propose a short implementation plan and list any missing information before making destructive or security-sensitive changes.
- Implement MAX Auth using the documented OAuth 2.0 Authorization Code flow with S256 PKCE and exact registered redirect URIs.
- Keep confidential client secrets, authorization-code exchange, refresh tokens, and token storage on the server. Never expose secrets or tokens to browser JavaScript, logs, source control, or URLs.
- Validate OAuth state, use secure HttpOnly cookies where applicable, and follow the docs' session and token-handling guidance.
- Request only the scopes needed for the agreed features. Do not assume a scope is enabled.
- Add clear configuration instructions using placeholder values only. Never ask the user to paste production secrets into chat.
- Add tests for state validation, callback errors, token exchange failures, session expiry, and authorization boundaries.
- Preserve existing application behavior and conventions. Do not replace unrelated code or introduce unnecessary dependencies.
- If a capability is not yet documented as available, do not fake it; clearly identify the missing API or integration prerequisite.

PARTNER / HOSTING INTEGRATIONS
Read the partner integration and hosting-tool documentation when the company goal includes a partner or hosting integration. Use the approved partner onboarding and customer account-linking flow. Resolve partner, customer, server, plan and permissions on trusted servers; never trust client-supplied ownership identifiers. Keep panel credentials server-side. Require explicit confirmation before server writes, restarts, destructive actions, or plugin installation. Do not add arbitrary shell execution or unrestricted panel access.

DELIVERABLES
1. A concise architecture summary and data-flow diagram.
2. A list of exact files changed and why.
3. Complete implementation with typed validation and secure error handling.
4. Environment-variable template with placeholders, never real secrets.
5. Automated tests and their actual results.
6. Local setup and deployment instructions.
7. A list of remaining prerequisites, unsupported capabilities, and security considerations.

Do not claim the integration is complete until the code has been built, tests have passed, and the end-to-end flow has been verified. Begin by retrieving the MAX documentation and inspecting this repository.`, [company, website, stack, goal]);

  async function copyPrompt() {
    await navigator.clipboard.writeText(prompt);
    setCopied(true);
  }

  return <section className="card" style={{ marginTop: 20, borderColor: "var(--blue)" }}>
    <div className="eyebrow"><Sparkles size={13} style={{ display: "inline", verticalAlign: "middle" }}/> AI IMPLEMENTATION BRIEF</div>
    <h2 className="card-title" style={{ fontSize: 23, marginTop: 8 }}>Ask your AI agent to set up MAX</h2>
    <p className="card-desc" style={{ whiteSpace: "normal" }}>Generate a repository-aware implementation prompt for ChatGPT, Claude, Claude Code, Cursor, or another coding agent. It includes public documentation links and tells the agent to retrieve the docs before coding.</p>
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(210px,1fr))", gap: 12, marginTop: 18 }}>
      <label style={{ display: "grid", gap: 6, fontSize: 12, fontWeight: 700 }}>Company name<input value={company} onChange={e=>setCompany(e.target.value)} placeholder="Your company" style={fieldStyle}/></label>
      <label style={{ display: "grid", gap: 6, fontSize: 12, fontWeight: 700 }}>Company website<input value={website} onChange={e=>setWebsite(e.target.value)} placeholder="https://example.com" style={fieldStyle}/></label>
      <label style={{ display: "grid", gap: 6, fontSize: 12, fontWeight: 700 }}>Technology stack<input value={stack} onChange={e=>setStack(e.target.value)} placeholder="Next.js, Node.js, Laravel…" style={fieldStyle}/></label>
      <label style={{ display: "grid", gap: 6, fontSize: 12, fontWeight: 700 }}>What should the agent build?<input value={goal} onChange={e=>setGoal(e.target.value)} style={fieldStyle}/></label>
    </div>
    <label style={{ display: "grid", gap: 7, marginTop: 16, fontSize: 12, fontWeight: 700 }}>Generated prompt<textarea readOnly value={prompt} rows={15} style={{ ...fieldStyle, resize: "vertical", fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace", fontSize: 11, lineHeight: 1.6, fontWeight: 400 }}/></label>
    <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 12 }}>
      <button type="button" onClick={copyPrompt} className="primary" style={{ border: 0, cursor: "pointer" }}>{copied ? <Check size={15}/> : <Copy size={15}/>} {copied ? "Copied prompt" : "Copy prompt for your AI agent"}</button>
      <a className="secondary" href={rawDocsUrl} target="_blank" rel="noreferrer">Open Markdown docs</a>
    </div>
    <p className="card-desc" style={{ marginTop: 12 }}>Paste the prompt into ChatGPT or Claude. For Claude Code and other repository agents, run it from the root of your company project.</p>
  </section>;
}

const fieldStyle: React.CSSProperties = { width: "100%", minHeight: 42, padding: "10px 12px", border: "1px solid var(--border)", borderRadius: 9, background: "var(--surface)", color: "var(--text)", outlineOffset: 2 };
