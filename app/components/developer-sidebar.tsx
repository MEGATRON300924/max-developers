"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Activity, AppWindow, BookOpen, Boxes, Code2, FileKey2, LayoutDashboard, Settings, ShieldCheck, Webhook, Workflow } from "lucide-react";

const groups = [
  { label: "Platform", items: [
    { label: "Home", href: "/dashboard", icon: LayoutDashboard },
    { label: "Applications", href: "/applications", icon: AppWindow },
    { label: "Credentials", href: "/credentials", icon: FileKey2 },
    { label: "Activity", href: "/activity", icon: Activity },
  ]},
  { label: "Build", items: [
    { label: "APIs", href: "/apis", icon: Code2 },
    { label: "Documentation", href: "/documentation", icon: BookOpen },
    { label: "Partner integrations", href: "/partner-integrations", icon: Workflow },
    { label: "Webhooks", href: "/webhooks", icon: Webhook },
    { label: "SDKs", href: "/sdks", icon: Boxes },
  ]},
  { label: "Manage", items: [
    { label: "Security", href: "/security", icon: ShieldCheck },
    { label: "Settings", href: "/settings", icon: Settings },
  ]},
];

export default function DeveloperSidebar() {
  const pathname = usePathname();
  return <aside className="sidebar">
    <div className="brand"><div className="logo">M</div><div className="brand-copy"><div className="brand-name">MAX</div><div className="brand-sub">Developer Platform</div></div></div>
    <nav className="nav" aria-label="Developer Platform">
      {groups.map((group) => <div className="nav-group" key={group.label}>
        <div className="nav-label">{group.label}</div>
        {group.items.map(({ label, href, icon: Icon }) => {
          const active = href === "/dashboard" ? pathname === "/dashboard" : pathname === href || pathname.startsWith(href + "/");
          return <Link key={href} href={href} className={"nav-item" + (active ? " active" : "")} aria-current={active ? "page" : undefined}><Icon strokeWidth={1.8}/><span>{label}</span></Link>;
        })}
      </div>)}
    </nav>
    <div className="sidebar-foot"><strong>MAX AI Ecosystem</strong><br/>Build experiences that connect to MAX.</div>
  </aside>;
}
