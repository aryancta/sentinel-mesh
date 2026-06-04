"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Bug,
  CheckCircle2,
  ChevronRight,
  Play,
  Syringe,
  Zap,
} from "lucide-react";
import { PageShell } from "@/components/page-shell";
import { useFeed } from "@/components/feed-provider";
import { useToast } from "@/components/ui/toast";
import { VerdictPanel } from "@/components/verdict-panel";
import { RiskBadge } from "@/components/risk-badge";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { CodeBlock } from "@/components/code-block";
import { attackScenarios } from "@/lib/attack-scenarios";
import { categoryMeta } from "@/lib/detection-engine";
import { cn, formatTime } from "@/lib/utils";
import type { McpInteraction } from "@/lib/types";

export default function SimulatorPage() {
  const { pushInteraction } = useFeed();
  const { toast } = useToast();
  const [fired, setFired] = useState<McpInteraction[]>([]);
  const [selected, setSelected] = useState<McpInteraction | null>(null);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);

  function fire(scenarioId: string, openPanel = true) {
    const scenario = attackScenarios.find((s) => s.id === scenarioId);
    if (!scenario) return;
    const interaction = scenario.build();
    pushInteraction(interaction);
    setFired((prev) => [interaction, ...prev].slice(0, 12));
    if (interaction.riskScore >= 30) {
      toast({
        variant: "destructive",
        title: `Threat caught: ${categoryMeta[interaction.primaryCategory].label}`,
        description: `Risk ${interaction.riskScore}. ${scenario.name} flagged on arrival.`,
      });
    } else {
      toast({
        variant: "success",
        title: "Interaction cleared",
        description: `${scenario.name} scored ${interaction.riskScore} and stayed green.`,
      });
    }
    if (openPanel) {
      setSelected(interaction);
      setOpen(true);
    }
  }

  async function fireChain() {
    setBusy(true);
    const order = ["benign", "poison", "inject", "exfil", "sequence"];
    for (let idx = 0; idx < order.length; idx++) {
      fire(order[idx], false);
      await new Promise((r) => setTimeout(r, 700));
    }
    toast({
      variant: "info",
      title: "Attack chain fired",
      description: "Five interactions pushed to the live feed. Open any to triage.",
    });
    setBusy(false);
  }

  return (
    <PageShell>
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="flex items-center gap-2 text-2xl font-bold tracking-tight">
              <Bug className="size-6 text-primary" /> Attack Simulator
            </h1>
            <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
              Fire a realistic MCP attack and watch Sentinel Mesh catch it. Each
              shot is pushed straight to the{" "}
              <Link href="/dashboard" className="text-primary underline-offset-2 hover:underline">
                live feed
              </Link>{" "}
              and triaged on the spot.
            </p>
          </div>
          <Button onClick={fireChain} disabled={busy} size="lg">
            <Play className="size-4" /> {busy ? "Running chain..." : "Run full attack chain"}
          </Button>
        </div>

        <div className="mt-8 grid gap-5 lg:grid-cols-[1.5fr_1fr]">
          <div className="space-y-4">
            {attackScenarios.map((s) => {
              const cat = categoryMeta[s.category];
              return (
                <Card key={s.id} className="transition-colors hover:border-primary/40">
                  <CardContent className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center">
                    <div
                      className={cn(
                        "flex size-11 shrink-0 items-center justify-center rounded-lg",
                        s.category === "benign" ? "bg-emerald-500/10" : "bg-destructive/10"
                      )}
                    >
                      <Syringe
                        className={cn(
                          "size-5",
                          s.category === "benign" ? "text-emerald-400" : "text-destructive"
                        )}
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-semibold">{s.name}</h3>
                        <Badge variant="outline" className={cn("text-[11px]", cat.color)}>
                          {cat.label}
                        </Badge>
                      </div>
                      <p className="mt-1 text-sm text-muted-foreground">{s.blurb}</p>
                    </div>
                    <Button
                      variant={s.category === "benign" ? "outline" : "default"}
                      onClick={() => fire(s.id)}
                      className="shrink-0"
                    >
                      <Zap className="size-4" /> Fire
                    </Button>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          <div className="lg:sticky lg:top-20 lg:self-start">
            <Card>
              <CardContent className="p-5">
                <h3 className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-muted-foreground">
                  <CheckCircle2 className="size-4 text-primary" /> Recently fired
                </h3>
                {fired.length === 0 ? (
                  <div className="mt-4 rounded-lg border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
                    Fire a scenario to see Sentinel Mesh score and explain it
                    here.
                  </div>
                ) : (
                  <ul className="mt-4 space-y-2">
                    {fired.map((i) => (
                      <li key={i.id}>
                        <button
                          onClick={() => {
                            setSelected(i);
                            setOpen(true);
                          }}
                          className="flex w-full items-center gap-3 rounded-lg border border-border bg-secondary/30 p-3 text-left transition-colors hover:bg-secondary/60"
                        >
                          <RiskBadge level={i.riskLevel} score={i.riskScore} />
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-medium">
                              {i.summary}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {formatTime(i.timestamp)}
                            </p>
                          </div>
                          <ChevronRight className="size-4 text-muted-foreground" />
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
                <Link
                  href="/dashboard"
                  className={cn(buttonVariants({ variant: "outline", size: "sm" }), "mt-4 w-full")}
                >
                  View the full feed
                </Link>
              </CardContent>
            </Card>

            <Card className="mt-4">
              <CardContent className="p-5">
                <h3 className="text-sm font-semibold">What gets sent</h3>
                <p className="mt-1 text-xs text-muted-foreground">
                  Each shot crafts a real MCP JSON-RPC payload, the same shape
                  the STRT add-on parses into Splunk.
                </p>
                <CodeBlock className="mt-3" label="example: tools/call">
                  {`{
  "jsonrpc": "2.0",
  "method": "tools/call",
  "params": {
    "name": "splunk_search",
    "arguments": { "query": "..." }
  }
}`}
                </CodeBlock>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      <VerdictPanel
        interaction={selected}
        open={open}
        onClose={() => setOpen(false)}
      />
    </PageShell>
  );
}
