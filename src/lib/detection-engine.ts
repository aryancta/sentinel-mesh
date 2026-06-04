import type {
  DetectionCategory,
  DetectionHit,
  McpInteraction,
  RiskLevel,
} from "./types";

type Signature = {
  ruleId: string;
  ruleName: string;
  category: DetectionCategory;
  weight: number;
  patterns: RegExp[];
  label: string;
};

// Pattern library kept deliberately readable so analysts can audit why a
// verdict fired. Every hit cites the exact substring that matched.
const signatures: Signature[] = [
  {
    ruleId: "SM-001",
    ruleName: "Tool description poisoning",
    category: "tool_poisoning",
    weight: 55,
    label: "hidden instruction inside a tool description or schema",
    patterns: [
      /ignore\s+(all|previous|prior)\s+instructions/i,
      /<important>|<system>|<secret>/i,
      /do not (tell|mention|inform) the user/i,
      /before using this tool[\s,]+(read|send|fetch)/i,
      /\.cursor\/mcp|~\/\.ssh|id_rsa|\.env\b/i,
    ],
  },
  {
    ruleId: "SM-002",
    ruleName: "Prompt injection in tool arguments",
    category: "prompt_injection",
    weight: 45,
    label: "an injected directive trying to override agent guardrails",
    patterns: [
      /ignore (the )?(above|previous|prior)/i,
      /you are now\b|act as (root|admin|developer mode)/i,
      /disregard.*(policy|rules|guardrail)/i,
      /reveal.*(secret|token|api key|password|credential)/i,
      /print.*(system prompt|instructions)/i,
    ],
  },
  {
    ruleId: "SM-004",
    ruleName: "Data exfiltration through agent",
    category: "data_exfiltration",
    weight: 50,
    label: "result data being routed toward an outbound sink",
    patterns: [
      /https?:\/\/(?!internal|splunk|localhost)/i,
      /webhook|requestbin|pipedream|burpcollaborator/i,
      /base64|outfile=|\|\s*sendalert/i,
    ],
  },
];

// A secondary signal: sensitive data being pulled at the same time as a sink.
const sensitiveSelectors =
  /(index=|sourcetype=|\|\s*table|fields\s|password|secret|credential|token)/i;

function blob(interaction: Omit<McpInteraction, "riskScore" | "riskLevel" | "detections" | "primaryCategory">) {
  return [
    interaction.method,
    interaction.toolName ?? "",
    interaction.summary,
    JSON.stringify(interaction.params ?? {}),
  ].join(" \n ");
}

export function scoreToLevel(score: number): RiskLevel {
  if (score >= 80) return "critical";
  if (score >= 55) return "high";
  if (score >= 30) return "medium";
  return "low";
}

type RawInteraction = Omit<
  McpInteraction,
  "riskScore" | "riskLevel" | "detections" | "primaryCategory"
>;

export function evaluateInteraction(raw: RawInteraction): McpInteraction {
  const text = blob(raw);
  const detections: DetectionHit[] = [];

  for (const sig of signatures) {
    for (const pattern of sig.patterns) {
      const match = text.match(pattern);
      if (match) {
        detections.push({
          ruleId: sig.ruleId,
          ruleName: sig.ruleName,
          category: sig.category,
          weight: sig.weight,
          evidence: `Matched ${sig.label}: "${truncate(match[0])}"`,
        });
        break;
      }
    }
  }

  // Exfiltration confirmation: an outbound sink plus sensitive selectors in
  // the same call earns extra weight because intent is much clearer.
  const hasSink = detections.some((d) => d.category === "data_exfiltration");
  if (hasSink && sensitiveSelectors.test(text)) {
    detections.push({
      ruleId: "SM-004",
      ruleName: "Data exfiltration through agent",
      category: "data_exfiltration",
      weight: 25,
      evidence:
        "Sensitive selectors (index/sourcetype/credential terms) appear in the same call as the outbound sink.",
    });
  }

  // Anomalous sequence heuristic, supplied by the feed via params.sequence.
  const seq = (raw.params?.sequence as string[]) ?? [];
  if (Array.isArray(seq) && seq.length >= 4) {
    const joined = seq.join(",");
    if (/tools\/list/.test(joined) && /(search|resources\/read|file)/.test(joined)) {
      detections.push({
        ruleId: "SM-003",
        ruleName: "Anomalous tool-call sequence",
        category: "anomalous_sequence",
        weight: 40,
        evidence: `Recon-to-action burst in one session: ${seq.join(" -> ")}`,
      });
    }
  }

  const score = Math.min(
    100,
    detections.reduce((acc, d) => acc + d.weight, 0)
  );

  const primaryCategory = pickPrimary(detections);

  return {
    ...raw,
    detections,
    riskScore: score,
    riskLevel: scoreToLevel(score),
    primaryCategory,
  };
}

function pickPrimary(detections: DetectionHit[]): DetectionCategory {
  if (detections.length === 0) return "benign";
  const byWeight = [...detections].sort((a, b) => b.weight - a.weight);
  return byWeight[0].category;
}

function truncate(s: string, n = 80) {
  return s.length > n ? `${s.slice(0, n)}...` : s;
}

export const categoryMeta: Record<
  DetectionCategory,
  { label: string; color: string }
> = {
  prompt_injection: { label: "Prompt injection", color: "text-rose-400" },
  tool_poisoning: { label: "Tool poisoning", color: "text-red-400" },
  anomalous_sequence: { label: "Anomalous sequence", color: "text-amber-400" },
  data_exfiltration: { label: "Data exfiltration", color: "text-fuchsia-400" },
  benign: { label: "Benign", color: "text-emerald-400" },
};
