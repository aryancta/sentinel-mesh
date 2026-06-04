import type {
  ContainmentAction,
  DetectionCategory,
  McpInteraction,
  MitreMapping,
  ThreatVerdict,
} from "./types";

const mitreByCategory: Record<DetectionCategory, MitreMapping[]> = {
  tool_poisoning: [
    { id: "T1195.002", tactic: "Initial Access", technique: "Supply Chain Compromise: Software" },
    { id: "T1059", tactic: "Execution", technique: "Command and Scripting Interpreter" },
  ],
  prompt_injection: [
    { id: "T1059", tactic: "Execution", technique: "Command and Scripting Interpreter" },
    { id: "T1027", tactic: "Defense Evasion", technique: "Obfuscated Files or Information" },
  ],
  anomalous_sequence: [
    { id: "T1087", tactic: "Discovery", technique: "Account Discovery" },
    { id: "T1530", tactic: "Collection", technique: "Data from Cloud Storage" },
  ],
  data_exfiltration: [
    { id: "T1041", tactic: "Exfiltration", technique: "Exfiltration Over C2 Channel" },
    { id: "T1567", tactic: "Exfiltration", technique: "Exfiltration Over Web Service" },
  ],
  benign: [],
};

const containmentByCategory: Record<DetectionCategory, ContainmentAction | undefined> = {
  tool_poisoning: {
    label: "Quarantine tool + block agent",
    description:
      "Remove the poisoned tool from the MCP registry and pause the agent token until the description is reviewed.",
    command: "splunk mcp tool quarantine --tool {tool} --agent {agent}",
  },
  prompt_injection: {
    label: "Revoke agent session token",
    description:
      "Invalidate the current MCP session so the injected directive cannot drive further tool calls.",
    command: "splunk mcp session revoke --session {session}",
  },
  data_exfiltration: {
    label: "Block sink + freeze session",
    description:
      "Block the outbound destination at the egress proxy and freeze the agent session for forensic review.",
    command: "splunk mcp session freeze --session {session} --block-egress",
  },
  anomalous_sequence: {
    label: "Throttle agent + open case",
    description:
      "Rate-limit the agent to read-only discovery and open a triage case for the recon-to-action burst.",
    command: "splunk mcp agent throttle --agent {agent} --mode read-only",
  },
  benign: undefined,
};

function fill(template: string, i: McpInteraction) {
  return template
    .replace("{tool}", i.toolName ?? "unknown")
    .replace("{agent}", i.agentId)
    .replace("{session}", i.sessionId);
}

// Deterministic, fully grounded verdict used in demo mode and as the schema
// the hosted Foundation-Sec model is asked to fill. Every sentence references
// the actual interaction so nothing is hallucinated.
export function localVerdict(i: McpInteraction): ThreatVerdict {
  const cat = i.primaryCategory;
  const evidence = i.detections.map((d) => d.evidence);
  const mitre = mitreByCategory[cat];
  const containmentTpl = containmentByCategory[cat];
  const containment = containmentTpl
    ? { ...containmentTpl, command: fill(containmentTpl.command, i) }
    : undefined;

  if (cat === "benign" || i.detections.length === 0) {
    return {
      summary: "Routine MCP interaction. No malicious pattern detected.",
      whatHappened: `Agent ${i.agentName} issued ${i.method}${
        i.toolName ? ` (${i.toolName})` : ""
      } in session ${i.sessionId}.`,
      whySuspicious:
        "All arguments stayed inside approved scopes and matched normal agent behavior. No injection, poisoning, or exfiltration markers were present.",
      mitre: [],
      recommendedResponse: "No action needed. Keep monitoring the session baseline.",
      confidence: 0.97,
      source: "sentinel-local",
    };
  }

  const summaries: Record<DetectionCategory, string> = {
    tool_poisoning:
      "Poisoned MCP tool definition: the tool description hides instructions aimed at the model, not the user.",
    prompt_injection:
      "Prompt injection inside tool arguments attempting to override the agent's guardrails.",
    data_exfiltration:
      "Agent is moving query results toward an outbound sink, consistent with data exfiltration.",
    anomalous_sequence:
      "Recon-to-action burst: the session enumerated tools then pivoted straight to high-impact calls.",
    benign: "",
  };

  const why: Record<DetectionCategory, string> = {
    tool_poisoning:
      "Legitimate tools describe what they do for a human operator. This description embeds directives that steer the model into unsafe actions, which is the defining marker of a tool-poisoning supply-chain attack on MCP.",
    prompt_injection:
      "The argument text instructs the model to ignore its policy and act outside its role. Trusted callers pass data, not new instructions, so this is a control-plane attack on the agent.",
    data_exfiltration:
      "An outbound destination appears in the same call that pulls indexed or sensitive data. Normal MCP tool calls keep results inside Splunk, so pairing a sink with a sensitive query is a strong exfiltration signal.",
    anomalous_sequence:
      "A short window that lists tools and then immediately reads resources or runs searches matches recon-then-collect tradecraft rather than the steady, narrow pattern of a healthy agent.",
    benign: "",
  };

  return {
    summary: summaries[cat],
    whatHappened: `Agent ${i.agentName} (${i.agentId}) called ${i.method}${
      i.toolName ? ` -> ${i.toolName}` : ""
    } from ${i.sourceIp} as user "${i.user}". Grounding evidence: ${evidence.join(
      " | "
    )}`,
    whySuspicious: why[cat],
    mitre,
    recommendedResponse: containment
      ? `${containment.description} Suggested step: ${containment.label}.`
      : "Escalate to the agent owner and review the session.",
    confidence: Math.min(0.98, 0.6 + i.riskScore / 250),
    source: "sentinel-local",
    containment,
  };
}

// Builds the prompt the hosted Foundation-Sec model is asked to fill. We force
// JSON so the answer stays structured and grounded in the event.
export function buildTriagePrompt(i: McpInteraction) {
  return `You are Foundation-Sec, a security triage model. Analyze this MCP (Model Context Protocol) interaction telemetry from Splunk and return ONLY JSON matching this schema:
{"summary": string, "whatHappened": string, "whySuspicious": string, "mitre": [{"id": string, "tactic": string, "technique": string}], "recommendedResponse": string, "confidence": number}

Ground every statement in the event. Do not invent fields that are not present.

EVENT:
${JSON.stringify(
  {
    method: i.method,
    toolName: i.toolName,
    agent: i.agentName,
    user: i.user,
    sourceIp: i.sourceIp,
    params: i.params,
    detections: i.detections,
    riskScore: i.riskScore,
  },
  null,
  2
)}`;
}
