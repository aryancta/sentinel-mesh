# Sentinel Mesh

> See and stop attacks against the AI agents now wired into your Splunk data.

In February 2026 Splunk shipped its MCP Server to GA, and every org rushing to
connect AI agents to Splunk through it quietly opened a brand-new attack
surface. Each agent action - an SPL search, a knowledge-object read, a tool
call - is now a path that classic SIEM rules never watched. Sentinel Mesh is
the detection and triage layer that watches that surface. It scores every MCP
interaction in real time, flags prompt injection, tool poisoning, anomalous
tool sequences, and data exfiltration, then hands analysts an explainable
verdict grounded in the actual event.

![Sentinel Mesh architecture](./public/architecture.svg)

## Demo in 60 seconds

1. Open the live console and watch normal agent traffic stream in, each row
   with a green low-risk score.
2. Hit the Attack Simulator and fire a poisoned tool description or an injected
   prompt.
3. A red high-risk event jumps to the top of the feed. Click it and the verdict
   panel explains, in plain English, what happened, why it is risky, the MITRE
   ATT&CK mapping, and a one-click containment action.
4. Approve the containment. The whole loop, attack to explained verdict, runs in
   well under ten seconds.

## What we built

- **Live agent activity feed** - a real-time stream of MCP JSON-RPC
  interactions, each scored 0-100 and color-coded by risk. Pause, filter by
  severity or category, and search across agents and tools.
- **Explainable threat verdict** - click any interaction for a structured
  triage: summary, what happened, why it is suspicious, MITRE mapping, grounding
  evidence, and a recommended response. Every sentence cites the event so
  nothing is hallucinated.
- **Attack simulator** - one-click buttons fire realistic prompt injection, tool
  poisoning, exfiltration, and anomalous-sequence payloads, plus a benign
  control. There is also a full attack-chain button for a hands-free demo.
- **Detection rule pack** - five ready-to-run SPL detections for the MCP threat
  classes, each mapped to MITRE ATT&CK, so a team gets coverage on day one
  without writing SPL.
- **One-click containment** - high-risk verdicts ship a concrete action (revoke
  token, quarantine tool, freeze session) an analyst can approve in a click.

## Why it stands out

Most entries at an AI-ops hackathon will be natural-language-to-SPL chatbots or
generic anomaly dashboards. Sentinel Mesh instead defends the exact new
capability the hackathon is promoting: the MCP Server. Splunk's own Threat
Research Team shipped a Technology Add-on to parse MCP JSON-RPC telemetry and
said plainly that securing MCP is still wide open. We built the detection
content that fits on top of it, and we route triage to the security-tuned
Foundation-Sec hosted model rather than a generic LLM.

## How it works

```
AI agent  ->  Splunk MCP Server  ->  index=mcp  ->  Sentinel Mesh engine  ->  Foundation-Sec  ->  Analyst console
```

The detection engine (`src/lib/detection-engine.ts`) matches each interaction
against a readable signature library and the rule pack, sums weighted hits into
a risk score, and tags a primary category. Flagged events are sent to
`/api/triage`, which calls your Splunk hosted Foundation-Sec model when a key is
configured and otherwise returns a fully grounded local verdict. Because the
local engine is deterministic and cites evidence, the app stays useful and
populated with zero configuration.

## Bring your own model

Sentinel Mesh runs in grounded demo mode out of the box. To route verdicts
through Splunk's hosted Foundation-Sec model, open **Settings** and paste your
AI Toolkit OpenAI-compatible chat endpoint and access token. Keys are stored
only in your browser (`localStorage` under `sentinel_mesh_api_keys`) and are
sent per request as headers to the triage route. They are never written to the
server, logged, or committed.

- Foundation-Sec hosted model: https://www.splunk.com/en_us/products/ai-toolkit.html
- Splunk MCP Server (Splunkbase): https://splunkbase.splunk.com/app/7931
- Splunk Developer Program license: https://dev.splunk.com/enterprise/dev_license

## Run it locally

```bash
npm install
npm run dev
# open http://localhost:3000
```

Production build:

```bash
npm run build
npm start
```

## Run with Docker

```bash
docker build -t app .
docker run -p 3000:3000 app
# open http://localhost:3000
```

## Tech stack

- Next.js 14 (App Router) and React 18
- TypeScript end to end
- Tailwind CSS with a shadcn-style component layer
- lucide-react for icons
- A Node route handler (`/api/triage`) that integrates the Foundation-Sec hosted
  model with graceful local fallback

## Architecture overview

```
src/
  app/
    page.tsx            landing page + architecture diagram
    dashboard/          live agent activity feed
    simulator/          attack simulator
    detections/         MCP detection rule pack
    settings/           bring-your-own-model panel
    api/triage/         triage route (Foundation-Sec + local fallback)
  components/           UI primitives, verdict panel, feed provider, nav
  lib/
    detection-engine.ts grounded scoring + signatures
    detection-rules.ts  SPL rule pack with MITRE mappings
    triage.ts           verdict builder + hosted-model prompt
    seed.ts             seeded MCP telemetry
    attack-scenarios.ts simulator payloads
    live-feed.ts        benign traffic generator
```

## Credits

Built by Aryan Choudhary for the Splunk Agentic Ops Hackathon (Security track).
Grounded in the Splunk Threat Research Team's MCP add-on work, the Foundation-Sec
hosted model launch, and public research on MCP tool poisoning and LLM alert
triage.
