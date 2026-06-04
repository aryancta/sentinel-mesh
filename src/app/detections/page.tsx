import Link from "next/link";
import { ShieldAlert, Target } from "lucide-react";
import { PageShell } from "@/components/page-shell";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { buttonVariants } from "@/components/ui/button";
import { CodeBlock } from "@/components/code-block";
import { detectionRules } from "@/lib/detection-rules";
import { categoryMeta } from "@/lib/detection-engine";
import { cn } from "@/lib/utils";
import type { RiskLevel } from "@/lib/types";

const severityStyle: Record<RiskLevel, string> = {
  low: "text-emerald-300 border-emerald-500/30 bg-emerald-500/10",
  medium: "text-amber-300 border-amber-500/30 bg-amber-500/10",
  high: "text-orange-300 border-orange-500/30 bg-orange-500/10",
  critical: "text-red-300 border-red-500/40 bg-red-500/10",
};

export const metadata = {
  title: "Detection Rule Pack - Sentinel Mesh",
};

export default function DetectionsPage() {
  return (
    <PageShell>
      <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="flex items-center gap-2 text-2xl font-bold tracking-tight">
              <ShieldAlert className="size-6 text-primary" /> MCP Detection Rule Pack
            </h1>
            <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
              Ready-to-run SPL for the MCP attack classes the brief calls out.
              Drop these into Splunk and get coverage on day one. Each rule maps
              to MITRE ATT&CK and feeds the live risk score.
            </p>
          </div>
          <Link
            href="/simulator"
            className={cn(buttonVariants({ variant: "outline", size: "sm" }))}
          >
            Test them in the simulator
          </Link>
        </div>

        <div className="mt-8 space-y-5">
          {detectionRules.map((rule) => {
            const cat = categoryMeta[rule.category];
            return (
              <Card key={rule.id}>
                <CardContent className="p-6">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-sm font-semibold text-primary">
                      {rule.id}
                    </span>
                    <h2 className="text-lg font-semibold">{rule.name}</h2>
                    <span
                      className={cn(
                        "rounded-full border px-2.5 py-0.5 text-xs font-semibold capitalize",
                        severityStyle[rule.severity]
                      )}
                    >
                      {rule.severity}
                    </span>
                    <Badge variant="outline" className={cn("text-[11px]", cat.color)}>
                      {cat.label}
                    </Badge>
                  </div>
                  <p className="mt-3 text-sm text-muted-foreground">
                    {rule.description}
                  </p>

                  <div className="mt-4 flex flex-wrap gap-2">
                    {rule.mitre.map((m) => (
                      <span
                        key={m.id}
                        className="inline-flex items-center gap-1.5 rounded-md border border-border bg-secondary/40 px-2 py-1 text-xs"
                      >
                        <Target className="size-3 text-rose-400" />
                        <span className="font-mono font-semibold text-rose-300">
                          {m.id}
                        </span>
                        <span className="text-muted-foreground">{m.technique}</span>
                      </span>
                    ))}
                  </div>

                  <CodeBlock className="mt-4" label="SPL">
                    {rule.spl}
                  </CodeBlock>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </PageShell>
  );
}
