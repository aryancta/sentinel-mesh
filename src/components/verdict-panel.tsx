"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  Cpu,
  Loader2,
  ShieldCheck,
  Sparkles,
  Target,
} from "lucide-react";
import { Drawer } from "@/components/ui/drawer";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { CodeBlock } from "@/components/code-block";
import { RiskBadge } from "@/components/risk-badge";
import { useToast } from "@/components/ui/toast";
import { categoryMeta } from "@/lib/detection-engine";
import { loadSettings, triageHeaders } from "@/lib/settings";
import { formatTime } from "@/lib/utils";
import type { McpInteraction, ThreatVerdict } from "@/lib/types";

export function VerdictPanel({
  interaction,
  open,
  onClose,
}: {
  interaction: McpInteraction | null;
  open: boolean;
  onClose: () => void;
}) {
  const { toast } = useToast();
  const [verdict, setVerdict] = useState<ThreatVerdict | null>(null);
  const [loading, setLoading] = useState(false);
  const [mode, setMode] = useState<string>("");
  const [contained, setContained] = useState(false);

  const fetchVerdict = useCallback(async (i: McpInteraction) => {
    setLoading(true);
    setVerdict(null);
    setContained(false);
    try {
      const res = await fetch("/api/triage", {
        method: "POST",
        headers: triageHeaders(loadSettings()),
        body: JSON.stringify({ interaction: i }),
      });
      if (!res.ok) throw new Error(`Triage failed (${res.status})`);
      const data = await res.json();
      setVerdict(data.verdict as ThreatVerdict);
      setMode(data.mode as string);
    } catch {
      toast({
        variant: "destructive",
        title: "Triage unavailable",
        description: "Could not reach the triage service. Try again.",
      });
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    if (open && interaction) {
      fetchVerdict(interaction);
    }
  }, [open, interaction, fetchVerdict]);

  function approveContainment() {
    if (!verdict?.containment) return;
    setContained(true);
    toast({
      variant: "success",
      title: "Containment approved",
      description: `${verdict.containment.label} queued for ${interaction?.agentName}.`,
    });
  }

  const cat = interaction ? categoryMeta[interaction.primaryCategory] : null;

  return (
    <Drawer open={open} onClose={onClose}>
      {interaction ? (
        <div className="flex flex-col">
          <div className="border-b border-border bg-secondary/30 p-6 pr-12">
            <div className="flex flex-wrap items-center gap-2">
              <RiskBadge level={interaction.riskLevel} score={interaction.riskScore} />
              {cat ? (
                <Badge variant="outline" className={cat.color}>
                  {cat.label}
                </Badge>
              ) : null}
              {interaction.simulated ? (
                <Badge variant="warning">Simulated</Badge>
              ) : null}
            </div>
            <h2 className="mt-3 text-xl font-semibold tracking-tight">
              {interaction.summary}
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              {interaction.agentName} ({interaction.agentId}) - {interaction.method}
              {interaction.toolName ? ` -> ${interaction.toolName}` : ""} -{" "}
              {formatTime(interaction.timestamp)}
            </p>
          </div>

          <div className="space-y-6 p-6">
            {loading ? (
              <div className="flex items-center gap-3 rounded-lg border border-border bg-secondary/30 p-6">
                <Loader2 className="size-5 animate-spin text-primary" />
                <div>
                  <p className="text-sm font-medium">Triaging interaction</p>
                  <p className="text-xs text-muted-foreground">
                    Grounding the verdict in the raw event data.
                  </p>
                </div>
              </div>
            ) : verdict ? (
              <>
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  {mode === "foundation-sec" ? (
                    <Sparkles className="size-3.5 text-accent" />
                  ) : (
                    <Cpu className="size-3.5 text-primary" />
                  )}
                  <span>
                    Verdict by{" "}
                    {verdict.source === "foundation-sec"
                      ? "Foundation-Sec hosted model"
                      : "Sentinel local engine"}
                  </span>
                  <span className="ml-auto font-mono">
                    confidence {Math.round(verdict.confidence * 100)}%
                  </span>
                </div>

                <Section icon={<Activity className="size-4 text-primary" />} title="Summary">
                  <p className="text-sm leading-relaxed text-foreground/90">
                    {verdict.summary}
                  </p>
                </Section>

                <Section
                  icon={<ShieldCheck className="size-4 text-accent" />}
                  title="What happened"
                >
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    {verdict.whatHappened}
                  </p>
                </Section>

                <Section
                  icon={<AlertTriangle className="size-4 text-amber-400" />}
                  title="Why it is suspicious"
                >
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    {verdict.whySuspicious}
                  </p>
                </Section>

                {verdict.mitre.length > 0 ? (
                  <Section
                    icon={<Target className="size-4 text-rose-400" />}
                    title="MITRE ATT&CK mapping"
                  >
                    <div className="flex flex-wrap gap-2">
                      {verdict.mitre.map((m) => (
                        <div
                          key={m.id}
                          className="rounded-lg border border-border bg-secondary/40 px-3 py-2"
                        >
                          <p className="font-mono text-xs font-semibold text-rose-300">
                            {m.id}
                          </p>
                          <p className="text-xs text-foreground/80">{m.technique}</p>
                          <p className="text-[11px] text-muted-foreground">{m.tactic}</p>
                        </div>
                      ))}
                    </div>
                  </Section>
                ) : null}

                {interaction.detections.length > 0 ? (
                  <Section
                    icon={<CheckCircle2 className="size-4 text-primary" />}
                    title="Grounding evidence"
                  >
                    <ul className="space-y-2">
                      {interaction.detections.map((d, idx) => (
                        <li
                          key={`${d.ruleId}-${idx}`}
                          className="rounded-lg border border-border bg-secondary/30 p-3 text-xs"
                        >
                          <span className="font-mono font-semibold text-primary">
                            {d.ruleId}
                          </span>{" "}
                          <span className="text-foreground/80">{d.ruleName}</span>
                          <p className="mt-1 text-muted-foreground">{d.evidence}</p>
                        </li>
                      ))}
                    </ul>
                  </Section>
                ) : null}

                <Section title="Recommended response">
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    {verdict.recommendedResponse}
                  </p>
                </Section>

                {verdict.containment ? (
                  <div className="rounded-xl border border-primary/30 bg-primary/5 p-4">
                    <p className="text-sm font-semibold text-primary">
                      One-click containment
                    </p>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {verdict.containment.description}
                    </p>
                    <CodeBlock className="mt-3" label="Suggested action">
                      {verdict.containment.command}
                    </CodeBlock>
                    <Button
                      className="mt-3 w-full"
                      onClick={approveContainment}
                      disabled={contained}
                      variant={contained ? "secondary" : "default"}
                    >
                      {contained ? (
                        <>
                          <CheckCircle2 className="size-4" /> Containment approved
                        </>
                      ) : (
                        <>Approve: {verdict.containment.label}</>
                      )}
                    </Button>
                  </div>
                ) : null}

                <Separator />

                <Section title="Raw JSON-RPC">
                  <CodeBlock label="mcp:jsonrpc">{interaction.rawJsonRpc}</CodeBlock>
                </Section>
              </>
            ) : null}
          </div>
        </div>
      ) : null}
    </Drawer>
  );
}

function Section({
  title,
  icon,
  children,
}: {
  title: string;
  icon?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div>
      <div className="mb-2 flex items-center gap-2">
        {icon}
        <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          {title}
        </h3>
      </div>
      {children}
    </div>
  );
}
