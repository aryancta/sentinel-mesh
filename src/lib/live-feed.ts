import { evaluateInteraction } from "./detection-engine";
import type { McpInteraction } from "./types";

// Pool of routine interactions used to keep the feed feeling live without
// fabricating threats. These all score low and stay green.
const benignTemplates: Array<
  Omit<McpInteraction, "id" | "timestamp" | "riskScore" | "riskLevel" | "detections" | "primaryCategory">
> = [
  {
    agentId: "agt-soc-copilot",
    agentName: "SOC Copilot",
    sessionId: "sess-7af3",
    sourceIp: "10.4.12.18",
    user: "svc_mcp_soc",
    method: "tools/call",
    toolName: "splunk_search",
    summary: "Counted notable events by severity",
    params: { query: "index=notable | stats count by severity" },
    rawJsonRpc:
      '{"jsonrpc":"2.0","method":"tools/call","params":{"name":"splunk_search","arguments":{"query":"index=notable | stats count by severity"}}}',
  },
  {
    agentId: "agt-obs-assistant",
    agentName: "Observability Assistant",
    sessionId: "sess-2b90",
    sourceIp: "10.4.12.21",
    user: "svc_mcp_obs",
    method: "tools/call",
    toolName: "splunk_search",
    summary: "Charted p95 latency for the checkout service",
    params: { query: "index=apm service=checkout | timechart p95(duration)" },
    rawJsonRpc:
      '{"jsonrpc":"2.0","method":"tools/call","params":{"name":"splunk_search","arguments":{"query":"index=apm service=checkout | timechart p95(duration)"}}}',
  },
  {
    agentId: "agt-platform-bot",
    agentName: "Platform Build Bot",
    sessionId: "sess-1c45",
    sourceIp: "10.4.12.30",
    user: "svc_mcp_plat",
    method: "resources/read",
    summary: "Read an approved deployment manifest lookup",
    params: { uri: "lookup://public/deploy_manifest.csv" },
    rawJsonRpc:
      '{"jsonrpc":"2.0","method":"resources/read","params":{"uri":"lookup://public/deploy_manifest.csv"}}',
  },
  {
    agentId: "agt-soc-copilot",
    agentName: "SOC Copilot",
    sessionId: "sess-7af3",
    sourceIp: "10.4.12.18",
    user: "svc_mcp_soc",
    method: "tools/list",
    summary: "Refreshed the available tool catalog",
    params: {},
    rawJsonRpc: '{"jsonrpc":"2.0","method":"tools/list","params":{}}',
  },
];

export function makeBenignInteraction(): McpInteraction {
  const t = benignTemplates[Math.floor(Math.random() * benignTemplates.length)];
  return evaluateInteraction({
    ...t,
    id: `live-${Date.now().toString(36)}-${Math.floor(Math.random() * 1000)}`,
    timestamp: new Date().toISOString(),
  });
}
