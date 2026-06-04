import Link from "next/link";
import {
  ArrowRight,
  Bug,
  Eye,
  FileSearch,
  Gauge,
  Radar,
  ShieldAlert,
  Sparkles,
  Workflow,
  Zap,
} from "lucide-react";
import { PageShell } from "@/components/page-shell";
import { ArchitectureDiagram } from "@/components/architecture-diagram";
import { Logo } from "@/components/logo";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const features = [
  {
    icon: Radar,
    title: "Live agent activity feed",
    desc: "Every MCP interaction with Splunk, scored in real time so suspicious agent behavior surfaces instead of hiding in raw logs.",
  },
  {
    icon: FileSearch,
    title: "Explainable verdicts",
    desc: "Click any flagged event for a plain-English explanation, the MITRE ATT&CK mapping, and a recommended response, grounded in the actual event.",
  },
  {
    icon: Bug,
    title: "Attack simulator",
    desc: "Fire a poisoned tool description or an injected prompt and watch Sentinel Mesh catch and explain it in seconds.",
  },
  {
    icon: ShieldAlert,
    title: "Detection rule pack",
    desc: "Ready-to-run SPL for tool poisoning, prompt injection, anomalous sequences, and exfiltration. Coverage on day one, no SPL to write.",
  },
  {
    icon: Workflow,
    title: "One-click containment",
    desc: "High-risk events come with a concrete action, like revoke token or quarantine tool, that an analyst can approve in a click.",
  },
  {
    icon: Sparkles,
    title: "Foundation-Sec triage",
    desc: "Routes flagged interactions to Splunk's security-tuned hosted model for a structured verdict. No API keys, no data egress.",
  },
];

const stats = [
  { value: "< 10s", label: "from attack to explained verdict" },
  { value: "5", label: "MCP detection rules shipped" },
  { value: "0", label: "API keys or data egress required" },
  { value: "100%", label: "verdicts grounded in event data" },
];

export default function HomePage() {
  return (
    <PageShell>
      <section className="relative overflow-hidden border-b border-border/60">
        <div className="bg-grid absolute inset-0 opacity-40" />
        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary/60 to-transparent" />
        <div className="relative mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-28">
          <div className="mx-auto max-w-3xl text-center">
            <Badge variant="outline" className="mb-5 gap-2 px-3 py-1 text-xs">
              <span className="size-1.5 animate-pulse rounded-full bg-primary" />
              Splunk Agentic Ops Hackathon - Security track
            </Badge>
            <h1 className="text-balance text-4xl font-bold tracking-tight sm:text-6xl">
              See and stop attacks against the AI agents wired into your{" "}
              <span className="bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
                Splunk data
              </span>
            </h1>
            <p className="mx-auto mt-6 max-w-2xl text-pretty text-lg text-muted-foreground">
              Every agent now talking to Splunk through the GA MCP Server is a
              new attack path that classic SIEM rules never watched. Sentinel
              Mesh ingests the MCP interaction stream, scores each call, and
              triages real threats with an explainable verdict in seconds.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <Link href="/dashboard" className={cn(buttonVariants({ size: "lg" }))}>
                Open the live console <ArrowRight className="size-4" />
              </Link>
              <Link
                href="/simulator"
                className={cn(buttonVariants({ size: "lg", variant: "outline" }))}
              >
                <Zap className="size-4" /> Run the attack simulator
              </Link>
            </div>
          </div>

          <div className="mx-auto mt-16 grid max-w-4xl grid-cols-2 gap-4 sm:grid-cols-4">
            {stats.map((s) => (
              <div
                key={s.label}
                className="rounded-xl border border-border bg-card/60 p-4 text-center"
              >
                <p className="text-2xl font-bold text-primary">{s.value}</p>
                <p className="mt-1 text-xs text-muted-foreground">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-bold tracking-tight">
            The semantic layer no WAF watches
          </h2>
          <p className="mt-4 text-muted-foreground">
            Splunk&apos;s Threat Research Team shipped an add-on to parse MCP
            JSON-RPC telemetry and flagged how much work is left to secure it.
            Sentinel Mesh is the detection and triage layer that sits on top.
          </p>
        </div>
        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((f) => (
            <Card key={f.title} className="transition-colors hover:border-primary/40">
              <CardContent className="p-6">
                <div className="flex size-11 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <f.icon className="size-5" />
                </div>
                <h3 className="mt-4 font-semibold">{f.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{f.desc}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      <section className="border-y border-border/60 bg-card/30">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-bold tracking-tight">
              How the data flows
            </h2>
            <p className="mt-4 text-muted-foreground">
              Agents call tools through the MCP Server. Telemetry lands in
              Splunk, the engine scores it, and only flagged events go to the
              hosted model. Everything stays in-platform.
            </p>
          </div>
          <div className="mt-12 overflow-x-auto rounded-xl border border-border bg-card p-6">
            <ArchitectureDiagram className="mx-auto min-w-[760px] max-w-4xl" />
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6">
        <div className="grid gap-8 lg:grid-cols-3">
          {[
            {
              icon: Eye,
              step: "01",
              title: "Watch",
              desc: "MCP JSON-RPC telemetry streams into index=mcp. The feed renders every agent call with a risk score.",
            },
            {
              icon: Gauge,
              step: "02",
              title: "Score",
              desc: "The detection engine matches each interaction against the MCP threat rule pack and assigns a 0-100 risk score.",
            },
            {
              icon: Sparkles,
              step: "03",
              title: "Explain",
              desc: "Flagged events get a Foundation-Sec verdict: what happened, why it is risky, the MITRE map, and a containment step.",
            },
          ].map((s) => (
            <div key={s.step} className="relative rounded-xl border border-border bg-card p-6">
              <span className="absolute right-5 top-5 font-mono text-sm text-muted-foreground/50">
                {s.step}
              </span>
              <div className="flex size-11 items-center justify-center rounded-lg bg-accent/10 text-accent">
                <s.icon className="size-5" />
              </div>
              <h3 className="mt-4 text-lg font-semibold">{s.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{s.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pb-24 sm:px-6">
        <div className="relative overflow-hidden rounded-2xl border border-primary/30 bg-gradient-to-br from-primary/10 via-card to-card p-10 text-center glow-primary">
          <Logo className="mx-auto size-10" />
          <h2 className="mt-4 text-2xl font-bold tracking-tight sm:text-3xl">
            Catch a live attack in under a minute
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-muted-foreground">
            Open the console, fire the simulator, and watch a brand-new,
            normally invisible AI-agent attack get caught and explained inside
            Splunk.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link href="/dashboard" className={cn(buttonVariants({ size: "lg" }))}>
              Open the live console <ArrowRight className="size-4" />
            </Link>
            <Link
              href="/detections"
              className={cn(buttonVariants({ size: "lg", variant: "outline" }))}
            >
              Browse the detection pack
            </Link>
          </div>
        </div>
      </section>
    </PageShell>
  );
}
