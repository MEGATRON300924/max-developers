"use client";

import Link from "next/link";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { AppWindow, ArrowRight, Building2, CheckCircle2, Copy, ExternalLink, KeyRound, LoaderCircle, RefreshCw, ShieldCheck, X, RotateCw } from "lucide-react";
import AgentSetupPrompt from "../components/agent-setup-prompt";

type Business = {
  id: string;
  businessId: string;
  displayName: string;
  legalName: string;
  status: string;
  verificationStatus: string;
  websiteUrl?: string | null;
};
type Credential = { id: string; label: string; clientId: string; createdAt: string; lastUsedAt?: string | null; revokedAt?: string | null };
type Application = {
  id: string;
  integrationName: string;
  websiteUrl: string;
  callbackUrl: string | null;
  connectorBaseUrl: string | null;
  description: string;
  requestedScopes: string[];
  approvedScopes: string[];
  status: "PENDING" | "APPROVED" | "REJECTED" | "SUSPENDED";
  reviewNote?: string | null;
  createdAt: string;
  business: { businessId: string; displayName: string; verificationStatus: string };
  oauthClient?: { clientId: string; redirectUris: string[]; scopes: string[]; isActive: boolean } | null;
  credentials: Credential[];
};
type OneTimeSecret = { title: string; values: Array<{ label: string; value: string }> };
const scopes = [
  ["hosting.servers.read", "Read server lists and status"],
  ["hosting.console.read", "Read console output and logs"],
  ["hosting.files.read", "Browse permitted files and configurations"],
  ["hosting.plugins.install", "Install approved plugins after confirmation"],
  ["hosting.config.write", "Update validated server configuration"],
  ["hosting.server.control", "Start, stop or restart servers after confirmation"],
  ["hosting.knowledge.write", "Submit company documentation to its private knowledge base"],
] as const;

function statusLabel(status: Application["status"]) {
  return ({ PENDING: "Awaiting review", APPROVED: "Approved", REJECTED: "Rejected", SUSPENDED: "Suspended" })[status];
}
function statusColor(status: Application["status"]) {
  return status === "APPROVED" ? "var(--success)" : status === "PENDING" ? "var(--warning)" : status === "REJECTED" ? "var(--danger)" : "var(--muted)";
}

export default function PartnerIntegrationsPage() {
  const [businesses, setBusinesses] = useState<Business[]>([]);
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [businessId, setBusinessId] = useState("");
  const [integrationName, setIntegrationName] = useState("");
  const [websiteUrl, setWebsiteUrl] = useState("");
  const [callbackUrl, setCallbackUrl] = useState("");
  const [connectorBaseUrl, setConnectorBaseUrl] = useState("");
  const [description, setDescription] = useState("");
  const [requestedScopes, setRequestedScopes] = useState<string[]>(["hosting.servers.read"]);
  const [oneTime, setOneTime] = useState<OneTimeSecret | null>(null);

  const load = useCallback(async () => {
    setLoading(true); setError("");
    try {
      const [businessResponse, applicationResponse] = await Promise.all([
        fetch("/api/businesses", { cache: "no-store" }),
        fetch("/api/partner-integrations", { cache: "no-store" })
      ]);
      const [businessData, applicationData] = await Promise.all([businessResponse.json(), applicationResponse.json()]);
      if (!businessResponse.ok) throw new Error(businessData.message || "Unable to load MAX Businesses.");
      if (!applicationResponse.ok) throw new Error(applicationData.message || "Unable to load partner applications.");
      const nextBusinesses = businessData.businesses || businessData.data?.businesses || [];
      const nextApplications = applicationData.applications || applicationData.data?.applications || [];
      setBusinesses(nextBusinesses);
      setApplications(nextApplications);
      if (!businessId && nextBusinesses.length) {
        const eligible = nextBusinesses.find((item: Business) => item.status === "ACTIVE" && item.verificationStatus === "VERIFIED");
        if (eligible) setBusinessId(eligible.id);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load partner integrations.");
    } finally { setLoading(false); }
  }, [businessId]);

  useEffect(() => { void load(); }, [load]);

  const eligibleBusinesses = businesses.filter((item) => item.status === "ACTIVE" && item.verificationStatus === "VERIFIED");
  const toggleScope = (scope: string, checked: boolean) => setRequestedScopes((current) => checked ? [...current, scope] : current.filter((item) => item !== scope));

  async function submitApplication(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!businessId || requestedScopes.length === 0) return;
    setSaving(true); setError(""); setNotice("");
    try {
      const response = await fetch("/api/partner-integrations", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ businessId, integrationName, websiteUrl, callbackUrl, connectorBaseUrl, description, requestedScopes })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || data.error?.message || "Unable to submit partner application.");
      setNotice("Your partner application has been submitted for MAX review.");
      setIntegrationName(""); setWebsiteUrl(""); setCallbackUrl(""); setConnectorBaseUrl(""); setDescription(""); setRequestedScopes(["hosting.servers.read"]);
      await load();
    } catch (err) { setError(err instanceof Error ? err.message : "Unable to submit partner application."); }
    finally { setSaving(false); }
  }

  async function rotate(application: Application, kind: "partner" | "oauth") {
    const label = kind === "partner" ? "MAX Partner API credential" : "MAX Auth OAuth client secret";
    if (!window.confirm(`Rotate the ${label} for “${application.integrationName}”? The old credential will be revoked immediately.`)) return;
    setBusyId(application.id); setError("");
    try {
      const endpoint = kind === "partner" ? "rotate-credentials" : "rotate-oauth";
      const response = await fetch(`/api/partner-integrations/${encodeURIComponent(application.id)}/${endpoint}`, { method: "POST" });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || data.error?.message || `Unable to rotate ${label.toLowerCase()}.`);
      const result = kind === "partner" ? data.credential || data.data?.credential : data.oauth || data.data?.oauth;
      if (!result) throw new Error("The server did not return the new one-time credential.");
      setOneTime({
        title: `${label} rotated`,
        values: kind === "partner"
          ? [{ label: "Client ID", value: result.clientId }, { label: "Client secret", value: result.clientSecret }]
          : [{ label: "OAuth client ID", value: result.clientId }, { label: "OAuth client secret", value: result.clientSecret }]
      });
      await load();
    } catch (err) { setError(err instanceof Error ? err.message : "Credential rotation failed."); }
    finally { setBusyId(null); }
  }

  async function copyAll() {
    if (!oneTime) return;
    await navigator.clipboard.writeText(oneTime.values.map((item) => `${item.label}: ${item.value}`).join("\n"));
    setNotice("Credential copied. Store it in your server-side secret manager.");
  }

  return <div className="shell">
    <aside className="sidebar">
      <Link href="/" className="brand"><div className="logo">M</div><div className="brand-copy"><div className="brand-name">MAX</div><div className="brand-sub">Developer Platform</div></div></Link>
      <nav className="nav">
        <div className="nav-group"><div className="nav-label">Platform</div><Link href="/dashboard" className="nav-item"><AppWindow/><span>Overview</span></Link><Link href="/applications" className="nav-item"><AppWindow/><span>Applications</span></Link><Link href="/partner-integrations" className="nav-item active"><Building2/><span>Partner integrations</span></Link></div>
        <div className="nav-group"><div className="nav-label">Build</div><Link href="/documentation" className="nav-item"><ShieldCheck/><span>Documentation</span></Link><Link href="/webhooks" className="nav-item"><ShieldCheck/><span>Webhooks</span></Link></div>
      </nav>
      <div className="sidebar-foot"><strong>MAX AI Ecosystem</strong><br/>Build experiences that connect to MAX.</div>
    </aside>
    <div className="main">
      <header className="topbar"><div className="breadcrumb">Partner integrations</div><div className="account"><div className="avatar">M</div></div></header>
      <main className="content">
        <div className="hero"><div><div className="eyebrow">MAX PARTNER PLATFORM</div><h1>Connect your company to MAX.</h1><p className="lead">Apply to become an approved MAX partner, link your customers' MAX Accounts, and bring your services into the normal MAX Webchat.</p></div><div style={{display:"flex",gap:8,alignItems:"center"}}><button className="secondary" onClick={() => void load()} disabled={loading}><RefreshCw size={15} style={{verticalAlign:"-2px",marginRight:6}}/>Refresh</button><Link className="secondary" href="/docs/partner-integrations">Read partner docs <ArrowRight size={14}/></Link></div></div>
        <section className="notice" style={{marginTop:20}}><ShieldCheck size={18}/><div><strong>Partner approval is required</strong><p>Only active, verified MAX Businesses with an owner or administrator can apply. MAX reviews your requested permissions and callback domain before issuing production credentials.</p></div></section>
        {error ? <div className="auth-error" role="alert">{error}</div> : null}
        {notice ? <div className="notice" style={{marginTop:14}}><CheckCircle2 size={17}/><div><strong>{notice}</strong></div></div> : null}

        <section className="card" style={{marginTop:20}}>
          <div style={{padding:"20px 22px",borderBottom:"1px solid var(--border)"}}><div className="eyebrow">NEW APPLICATION</div><h2 style={{fontSize:19,margin:"7px 0 4px"}}>Apply for partner access</h2><p className="card-desc">Tell us about your product and the capabilities you need. Request only the permissions your integration requires.</p></div>
          {eligibleBusinesses.length === 0 ? <div style={{padding:24}}><p className="card-desc">You need an active, verified MAX Business before applying. Create or complete your business profile in MAX Auth, then return here.</p><a className="primary" href="https://api.max-ai.name.ng/business" target="_blank" rel="noreferrer" style={{marginTop:12,display:"inline-flex"}}>Open MAX Business <ExternalLink size={14}/></a></div> : <form onSubmit={submitApplication} style={{padding:22,display:"grid",gap:16}}>
            <label className="field-label">MAX Business<select required value={businessId} onChange={(e)=>setBusinessId(e.target.value)}>{eligibleBusinesses.map((business)=><option key={business.id} value={business.id}>{business.displayName} · {business.businessId}</option>)}</select></label>
            <div className="form-grid">
              <label className="field-label">Integration name<input required minLength={2} maxLength={120} value={integrationName} onChange={(e)=>setIntegrationName(e.target.value)} placeholder="e.g. VyraniumCloud"/></label>
              <label className="field-label">Company website<input required type="url" value={websiteUrl} onChange={(e)=>setWebsiteUrl(e.target.value)} placeholder="https://company.example"/></label>
              <label className="field-label">OAuth callback URL<input required type="url" value={callbackUrl} onChange={(e)=>setCallbackUrl(e.target.value)} placeholder="https://company.example/auth/max/callback"/></label>
              <label className="field-label">Connector API base URL<input required type="url" value={connectorBaseUrl} onChange={(e)=>setConnectorBaseUrl(e.target.value)} placeholder="https://api.company.example/max/v1"/></label>
              <label className="field-label">Integration description<textarea required minLength={20} maxLength={2000} rows={3} value={description} onChange={(e)=>setDescription(e.target.value)} placeholder="Explain what your integration does and how customers will use MAX."/></label>
            </div>
            <div><div className="field-label" style={{marginBottom:9}}>Requested permissions</div><div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(240px,1fr))",gap:9}}>{scopes.map(([scope,label])=><label key={scope} className="scope-option"><input type="checkbox" checked={requestedScopes.includes(scope)} onChange={(e)=>toggleScope(scope,e.target.checked)}/><span><strong>{scope}</strong><small>{label}</small></span></label>)}</div></div>
            <div style={{display:"flex",justifyContent:"flex-end"}}><button className="primary" type="submit" disabled={saving || !integrationName.trim() || !websiteUrl.startsWith("https://") || !callbackUrl.startsWith("https://") || !connectorBaseUrl.startsWith("https://") || requestedScopes.length===0}>{saving ? <><LoaderCircle className="animate-spin" size={15}/> Submitting…</> : <>Submit for review <ArrowRight size={15}/></>}</button></div>
          </form>}
        </section>

        <section style={{marginTop:28}}><div className="section-head"><div><div className="eyebrow">YOUR PARTNERSHIPS</div><h2 className="section-title">Partner applications</h2><p className="section-desc">Track review status and manage issued credentials.</p></div></div>
          {loading && applications.length===0 ? <section className="card" style={{padding:24}}><LoaderCircle className="animate-spin" size={18}/></section> : applications.length===0 ? <section className="card" style={{padding:30,textAlign:"center"}}><Building2 size={26} style={{margin:"0 auto 10px"}}/><strong>No partner applications</strong><p className="card-desc" style={{marginTop:6}}>Your company's applications will appear here.</p></section> : <div className="card list">{applications.map((application)=><div className="list-row" key={application.id} style={{alignItems:"flex-start"}}>
            <div className="icon-box"><Building2 size={19}/></div>
            <div className="row-main" style={{minWidth:0}}><div className="row-title">{application.integrationName}</div><div className="row-sub">{application.business.displayName} · {application.status === "APPROVED" ? "Production access granted" : application.status === "PENDING" ? "Waiting for MAX review" : application.status === "REJECTED" ? "Review declined" : "Integration suspended"}</div><div className="row-sub">Connector: {application.connectorBaseUrl || "Not configured"}</div><div className="row-sub" style={{marginTop:6}}>Requested: {application.requestedScopes.join(", ")}</div>{application.approvedScopes.length>0 ? <div className="row-sub">Approved: {application.approvedScopes.join(", ")}</div> : null}{application.reviewNote ? <div className="row-sub">Review note: {application.reviewNote}</div> : null}
              {application.oauthClient?.clientId ? <div className="row-sub" style={{fontFamily:"monospace",marginTop:7}}>OAuth client: {application.oauthClient.clientId}</div> : null}
              {application.credentials?.filter((item)=>!item.revokedAt).map((item)=><div className="row-sub" key={item.id} style={{fontFamily:"monospace"}}>Partner client: {item.clientId}</div>)}
              {application.status==="APPROVED" ? <div style={{display:"flex",gap:8,flexWrap:"wrap",marginTop:12}}><button className="secondary" onClick={()=>void rotate(application,"partner")} disabled={busyId===application.id}><RotateCw size={13}/> Rotate partner credential</button><button className="secondary" onClick={()=>void rotate(application,"oauth")} disabled={busyId===application.id}><KeyRound size={13}/> Rotate OAuth secret</button></div> : null}
            </div>
            <span className="status" style={{color:statusColor(application.status),whiteSpace:"nowrap"}}>{statusLabel(application.status)}</span>
          </div>)}</div>}
        </section>
        <AgentSetupPrompt />
        <div className="footer"><Link href="/dashboard">← Back to developer dashboard</Link></div>
      </main>
    </div>
    {oneTime ? <div className="modal-backdrop" role="presentation" onClick={()=>setOneTime(null)}><div className="modal" role="dialog" aria-modal="true" aria-labelledby="secret-title" onClick={(e)=>e.stopPropagation()}><div className="modal-head"><div><div className="eyebrow">ONE-TIME SECRET</div><h2 id="secret-title">{oneTime.title}</h2></div><button className="icon-button" onClick={()=>setOneTime(null)} aria-label="Close"><X size={17}/></button></div><p className="card-desc">The previous credential has been revoked. Copy this new value into your server-side secret manager now. It will not be shown again.</p>{oneTime.values.map((item)=><div className="secret-row" key={item.label}><span>{item.label}</span><code>{item.value}</code></div>)}<button className="primary" style={{marginTop:16}} onClick={()=>void copyAll()}><Copy size={14}/> Copy credentials</button></div></div> : null}
  </div>;
}
