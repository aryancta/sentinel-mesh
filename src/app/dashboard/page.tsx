"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Activity,
  CircleDot,
  Info,
  Pause,
  Play,
  Search,
  ShieldAlert,
  Zap,
} from "lucide-react";
import { PageShell } from "@/components/page-shell";
import { useFeed } from "@/components/feed-provider";
import { VerdictPanel } from "@/components/verdict-panel";
import { RiskBadge } from "@/components/risk-badge";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { categoryMeta } from "@/lib/detection-engine";
import { loadSettings, hasLiveModel } from "@/lib/settings";
import { cn, relativeTime } from "@/lib/utils";
import type { McpInteraction, RiskLevel } from "@/lib/types";

const levelOrder: Record<RiskLevel, number> = {
  critical: 0,
  high: 1,
  medium: 2,
  low: 3,
};

const filters: Array<{ key: "all" | "flagged" | RiskLevel; label: string }> = [
  { key: "all", label: "All" },
  { key: "flagged", label: "Flagged" },
  { key: "critical", label: "Critical" },
  { key: "high", label: "High" },
  { key: "medium", label: "Medium" },
  { key: "low", label: "Low" },
];

export default function DashboardPage() {
  const { interactions, live, setLive, lastPushedId } = useFeed();
  const [selected, setSelected] = useState<McpInteraction | null>(null);
  const [open, setOpen] = useState(false);
  const [filter, setFilter] = useState<(typeof filters)[number]["key"]>("all");
  const [query, setQuery] = useState("");
  const [liveModel, setLiveModel] = useState(false);

  useEffect(() => {
    setLiveModel(hasLiveModel(loadSettings()));
  }, []);

  const stats = useMemo(() => {
    const flagged = interactions.filter((i) => i.riskScore >= 30);
    const critical = interactions.filter((i) => i.riskLevel === "critical");
    const avg =
      interactions.length === 0
        ? 0
        : Math.round(
            interactions.reduce((a, i) => a + i.riskScore, 0) / interactions.length
          );
    return { total: interactions.length, flagged: flagged.length, critical: critical.length, avg };
  }, [interactions]);

  const visible = useMemo(() => {
    let rows = [...interactions];
    if (filter === "flagged") rows = rows.filter((i) => i.riskScore >= 30);
    else if (filter !== "all") rows = rows.filter((i) => i.riskLevel === filter);
    if (query.trim()) {
      const q = query.toLowerCase();
      rows = rows.filter(
        (i) =>
          i.agentName.toLowerCase().includes(q) ||
          i.summary.toLowerCase().includes(q) ||
          i.method.toLowerCase().includes(q) ||
          (i.toolName ?? "").toLowerCase().includes(q)
      );
    }
    return rows;
  }, [interactions, filter, query]);

  function openVerdict(i: McpInteraction) {
    setSelected(i);
    setOpen(true);
  }

  return (
    <PageShell>
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="flex items-center gap-2 text-2xl font-bold tracking-tight">
              <Activity className="size-6 text-primary" /> Live Agent Activity
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              MCP interactions against Splunk, scored as they arrive.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant={live ? "secondary" : "default"}
              size="sm"
              onClick={() => setLive(!live)}
            >
              {live ? <Pause className="size-4" /> : <Play className="size-4" />}
              {live ? "Pause feed" : "Resume feed"}
            </Button>
            <Link href="/simulator" className={cn(buttonVariants({ size: "sm" }))}>
              <Zap className="size-4" /> Simulate attack
            </Link>
          </div>
        </div>

        {!liveModel ? (
          <div className="mt-5 flex items-start gap-3 rounded-lg border border-accent/30 bg-accent/5 p-3 text-sm">
            <Info className="mt-0.5 size-4 shrink-0 text-accent" />
            <p className="text-muted-foreground">
              Running in demo mode with the grounded local engine. Add your
              Foundation-Sec hosted model in{" "}
              <Link href="/settings" className="font-medium text-accent underline-offset-2 hover:underline">
                Settings
              </Link>{" "}
              to route verdicts through Splunk&apos;s security-tuned model.
            </p>
          </div>
        ) : null}

        <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
          <StatCard label="Interactions" value={stats.total} icon={<CircleDot className="size-4 text-primary" />} />
          <StatCard label="Flagged" value={stats.flagged} icon={<ShieldAlert className="size-4 text-amber-400" />} />
          <StatCard label="Critical" value={stats.critical} icon={<ShieldAlert className="size-4 text-red-400" />} tone="text-red-300" />
          <StatCard label="Avg risk" value={stats.avg} icon={<Activity className="size-4 text-accent" />} />
        </div>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap gap-1.5">
            {filters.map((f) => (
              <button
                key={f.key}
                onClick={() => setFilter(f.key)}
                className={cn(
                  "rounded-full border px-3 py-1 text-xs font-medium transition-colors",
                  filter === f.key
                    ? "border-primary/50 bg-primary/15 text-primary"
                    : "border-border text-muted-foreground hover:text-foreground"
                )}
              >
                {f.label}
              </button>
            ))}
          </div>
          <div className="relative w-full sm:w-72">
            <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search agent, tool, method..."
              className="pl-9"
            />
          </div>
        </div>

        <Card className="mt-4 overflow-hidden">
          <div className="hidden grid-cols-[auto_1fr_auto_auto] gap-4 border-b border-border px-4 py-2.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground md:grid">
            <span className="w-28">Risk</span>
            <span>Interaction</span>
            <span className="w-40">Category</span>
            <span className="w-20 text-right">Time</span>
          </div>
          <div className="scrollbar-thin max-h-[60vh] divide-y divide-border/60 overflow-y-auto">
            {visible.length === 0 ? (
              <div className="p-10 text-center text-sm text-muted-foreground">
                No interactions match this filter.
              </div>
            ) : (
              visible.map((i) => {
                const cat = categoryMeta[i.primaryCategory];
                const isNew = i.id === lastPushedId;
                return (
                  <button
                    key={i.id}
                    onClick={() => openVerdict(i)}
                    className={cn(
                      "feed-row grid w-full grid-cols-1 gap-2 px-4 py-3 text-left transition-colors hover:bg-secondary/40 md:grid-cols-[auto_1fr_auto_auto] md:items-center md:gap-4",
                      isNew && "animate-fade-in-up bg-primary/5"
                    )}
                  >
                    <div className="w-28">
                      <RiskBadge level={i.riskLevel} score={i.riskScore} />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-foreground">
                        {i.summary}
                      </p>
                      <p className="truncate text-xs text-muted-foreground">
                        {i.agentName} - {i.method}
                        {i.toolName ? ` -> ${i.toolName}` : ""} - {i.sourceIp}
                      </p>
                    </div>
                    <div className="w-40">
                      <Badge variant="outline" className={cn("text-[11px]", cat.color)}>
                        {cat.label}
                      </Badge>
                      {i.simulated ? (
                        <Badge variant="warning" className="ml-1 text-[11px]">
                          sim
                        </Badge>
                      ) : null}
                    </div>
                    <div className="w-20 text-left text-xs text-muted-foreground md:text-right">
                      {relativeTime(i.timestamp)}
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </Card>
      </div>

      <VerdictPanel
        interaction={selected}
        open={open}
        onClose={() => setOpen(false)}
      />
    </PageShell>
  );
}

function StatCard({
  label,
  value,
  icon,
  tone,
}: {
  label: string;
  value: number | string;
  icon: React.ReactNode;
  tone?: string;
}) {
  return (
    <Card>
      <CardContent className="flex items-center justify-between p-4">
        <div>
          <p className="text-xs text-muted-foreground">{label}</p>
          <p className={cn("mt-1 text-2xl font-bold", tone)}>{value}</p>
        </div>
        <div className="flex size-9 items-center justify-center rounded-lg bg-secondary">
          {icon}
        </div>
      </CardContent>
    </Card>
  );
}
