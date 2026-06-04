"use client";

import { useEffect, useState } from "react";
import {
  CheckCircle2,
  ExternalLink,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  Sparkles,
  Trash2,
} from "lucide-react";
import { PageShell } from "@/components/page-shell";
import { useToast } from "@/components/ui/toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  clearSettings,
  hasLiveModel,
  loadSettings,
  saveSettings,
  type StoredSettings,
} from "@/lib/settings";

export default function SettingsPage() {
  const { toast } = useToast();
  const [endpoint, setEndpoint] = useState("");
  const [token, setToken] = useState("");
  const [showToken, setShowToken] = useState(false);
  const [live, setLive] = useState(false);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const s = loadSettings();
    setEndpoint(s.foundationSecEndpoint ?? "");
    setToken(s.foundationSecToken ?? "");
    setLive(hasLiveModel(s));
    setLoaded(true);
  }, []);

  function handleSave() {
    const next: StoredSettings = {
      foundationSecEndpoint: endpoint.trim() || undefined,
      foundationSecToken: token.trim() || undefined,
    };
    saveSettings(next);
    setLive(hasLiveModel(next));
    toast({
      variant: "success",
      title: "Settings saved",
      description: hasLiveModel(next)
        ? "Verdicts will route through your Foundation-Sec endpoint."
        : "Keys cleared. Running in grounded demo mode.",
    });
  }

  function handleClear() {
    clearSettings();
    setEndpoint("");
    setToken("");
    setLive(false);
    toast({ variant: "info", title: "Keys removed", description: "Back to demo mode." });
  }

  return (
    <PageShell>
      <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="flex items-center gap-2 text-2xl font-bold tracking-tight">
              <KeyRound className="size-6 text-primary" /> Settings
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Connect your own Splunk hosted model. Keys live only in this
              browser.
            </p>
          </div>
          {loaded ? (
            <Badge variant={live ? "default" : "warning"} className="gap-1.5">
              <span
                className={`size-1.5 rounded-full ${live ? "bg-primary" : "bg-amber-400"}`}
              />
              {live ? "Live model" : "Demo mode"}
            </Badge>
          ) : null}
        </div>

        <Card className="mt-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Sparkles className="size-4 text-accent" /> Foundation-Sec hosted model
            </CardTitle>
            <p className="text-sm text-muted-foreground">
              Splunk&apos;s security-tuned model (foundation-sec-1.1-8b-instruct)
              powers explainable triage. It is sponsored by this hackathon -
              leave blank to use demo mode. Point this at your Splunk AI Toolkit
              OpenAI-compatible chat endpoint.
            </p>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="endpoint">Model endpoint URL</Label>
              <Input
                id="endpoint"
                name="endpoint"
                placeholder="https://<your-splunk-cloud>/ai-toolkit/v1/chat/completions"
                value={endpoint}
                onChange={(e) => setEndpoint(e.target.value)}
                autoComplete="off"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="token">Access token</Label>
              <div className="relative">
                <Input
                  id="token"
                  name="token"
                  type={showToken ? "text" : "password"}
                  placeholder="Bearer token for the hosted model"
                  value={token}
                  onChange={(e) => setToken(e.target.value)}
                  autoComplete="off"
                  className="pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowToken((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  aria-label={showToken ? "Hide token" : "Show token"}
                >
                  {showToken ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                </button>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <Button onClick={handleSave}>
                <CheckCircle2 className="size-4" /> Save settings
              </Button>
              <Button variant="outline" onClick={handleClear}>
                <Trash2 className="size-4" /> Clear keys
              </Button>
              <a
                href="https://www.splunk.com/en_us/products/ai-toolkit.html"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-2 text-sm text-accent hover:underline"
              >
                Get access via Splunk AI Toolkit <ExternalLink className="size-3.5" />
              </a>
            </div>
          </CardContent>
        </Card>

        <Card className="mt-5 border-primary/20 bg-primary/5">
          <CardContent className="flex items-start gap-3 p-5">
            <Lock className="mt-0.5 size-5 shrink-0 text-primary" />
            <div className="text-sm text-muted-foreground">
              <p className="font-medium text-foreground">
                Your keys never leave this browser.
              </p>
              <p className="mt-1">
                We store them in localStorage under{" "}
                <code className="rounded bg-secondary px-1.5 py-0.5 font-mono text-xs">
                  sentinel_mesh_api_keys
                </code>{" "}
                and send them per request as headers to the triage route. They
                are never written to our server, logged, or committed to git.
                With no key set, Sentinel Mesh runs the grounded local engine so
                every screen stays populated.
              </p>
            </div>
          </CardContent>
        </Card>

        <Card className="mt-5">
          <CardContent className="p-5 text-sm text-muted-foreground">
            <p className="font-medium text-foreground">Sponsored surfaces used</p>
            <ul className="mt-2 space-y-1.5">
              <li>
                Foundation-Sec-1.1-8b-instruct hosted model -{" "}
                <a
                  className="text-accent hover:underline"
                  href="https://www.splunk.com/en_us/blog/artificial-intelligence/splunk-launches-hosted-generative-ai-models.html"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  release notes
                </a>
              </li>
              <li>
                Splunk MCP Server (Splunkbase) -{" "}
                <a
                  className="text-accent hover:underline"
                  href="https://splunkbase.splunk.com/app/7931"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  app listing
                </a>
              </li>
              <li>
                Splunk Developer Program license -{" "}
                <a
                  className="text-accent hover:underline"
                  href="https://dev.splunk.com/enterprise/dev_license"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  sign up
                </a>
              </li>
            </ul>
          </CardContent>
        </Card>
      </div>
    </PageShell>
  );
}
