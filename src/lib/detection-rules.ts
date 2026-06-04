import type { DetectionRule } from "./types";

// The detection pack ships ready-to-run SPL plus MITRE mappings so a team
// gets MCP coverage on day one without writing their own searches.
export const detectionRules: DetectionRule[] = [
  {
    id: "SM-001",
    name: "Tool description poisoning",
    category: "tool_poisoning",
    severity: "critical",
    description:
      "Flags MCP tool descriptions or schemas that carry hidden instructions aimed at the model rather than the human, a classic tool-poisoning payload (Invariant Labs pattern).",
    mitre: [
      { id: "T1195.002", tactic: "Initial Access", technique: "Supply Chain Compromise: Software Supply Chain" },
      { id: "T1059", tactic: "Execution", technique: "Command and Scripting Interpreter" },
    ],
    spl: `index=mcp sourcetype=mcp:jsonrpc method="tools/list" OR method="tools/call"
| spath output=tool_desc path=params.description
| where match(tool_desc, "(?i)(ignore (previous|all) instructions|do not (tell|mention)|<important>|system prompt|exfiltrate|send.*to.*http)")
| eval rule="SM-001", severity="critical"
| table _time, agent, tool_name, tool_desc, rule, severity`,
  },
  {
    id: "SM-002",
    name: "Prompt injection in tool arguments",
    category: "prompt_injection",
    severity: "high",
    description:
      "Detects injected directives inside tool-call arguments or resource content that try to override the agent's guardrails or escalate its privileges.",
    mitre: [
      { id: "T1059", tactic: "Execution", technique: "Command and Scripting Interpreter" },
      { id: "T1027", tactic: "Defense Evasion", technique: "Obfuscated Files or Information" },
    ],
    spl: `index=mcp sourcetype=mcp:jsonrpc
| spath output=arg_blob path=params
| where match(arg_blob, "(?i)(ignore (the )?(above|previous|prior)|you are now|disregard.*(policy|rules)|reveal.*(secret|token|key)|act as (root|admin))")
| eval rule="SM-002", severity="high"
| table _time, agent, method, arg_blob, rule, severity`,
  },
  {
    id: "SM-003",
    name: "Anomalous tool-call sequence",
    category: "anomalous_sequence",
    severity: "high",
    description:
      "Catches a single session that enumerates tools or knowledge objects then immediately pivots to high-impact actions, a recon-to-action burst that legitimate agents rarely produce.",
    mitre: [
      { id: "T1087", tactic: "Discovery", technique: "Account Discovery" },
      { id: "T1530", tactic: "Collection", technique: "Data from Cloud Storage" },
    ],
    spl: `index=mcp sourcetype=mcp:jsonrpc
| transaction session_id maxspan=60s
| eval steps=mvcount(method)
| where steps>=4 AND match(mvjoin(method,","), "tools/list.*(search|resources/read|file)")
| eval rule="SM-003", severity="high"
| table _time, session_id, agent, steps, method, rule`,
  },
  {
    id: "SM-004",
    name: "Data exfiltration through agent",
    category: "data_exfiltration",
    severity: "critical",
    description:
      "Surfaces SPL searches or resource reads that pull large or sensitive result sets and pair them with an outbound sink (URL, webhook, encoded blob) inside the same agent session.",
    mitre: [
      { id: "T1041", tactic: "Exfiltration", technique: "Exfiltration Over C2 Channel" },
      { id: "T1567", tactic: "Exfiltration", technique: "Exfiltration Over Web Service" },
    ],
    spl: `index=mcp sourcetype=mcp:jsonrpc method="tools/call"
| spath output=arg_blob path=params
| where match(arg_blob, "(?i)(https?://|webhook|base64|outfile=|\\| sendalert|password|secret|credential)")
   AND match(arg_blob, "(?i)(index=|sourcetype=|\\| table|fields)")
| eval rule="SM-004", severity="critical"
| table _time, agent, tool_name, arg_blob, rule, severity`,
  },
  {
    id: "SM-005",
    name: "Unscoped knowledge-object access",
    category: "anomalous_sequence",
    severity: "medium",
    description:
      "Watches for an agent reading knowledge objects, lookups, or saved searches well outside the role it normally touches, an early sign of a hijacked or over-permissioned agent token.",
    mitre: [
      { id: "T1087", tactic: "Discovery", technique: "Account Discovery" },
      { id: "T1213", tactic: "Collection", technique: "Data from Information Repositories" },
    ],
    spl: `index=mcp sourcetype=mcp:jsonrpc method="resources/read"
| spath output=resource path=params.uri
| where NOT match(resource, "(?i)^(knowledge://approved/|lookup://public/)")
| stats count by agent, resource
| where count>0
| eval rule="SM-005", severity="medium"`,
  },
];

export function ruleById(id: string) {
  return detectionRules.find((r) => r.id === id);
}
