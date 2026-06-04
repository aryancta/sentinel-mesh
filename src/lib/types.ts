export type RiskLevel = "low" | "medium" | "high" | "critical";

export type MitreMapping = {
  id: string;
  tactic: string;
  technique: string;
};

export type DetectionHit = {
  ruleId: string;
  ruleName: string;
  category: DetectionCategory;
  weight: number;
  evidence: string;
};

export type DetectionCategory =
  | "prompt_injection"
  | "tool_poisoning"
  | "anomalous_sequence"
  | "data_exfiltration"
  | "benign";

export type ContainmentAction = {
  label: string;
  description: string;
  command: string;
};

export type ThreatVerdict = {
  summary: string;
  whatHappened: string;
  whySuspicious: string;
  mitre: MitreMapping[];
  recommendedResponse: string;
  confidence: number;
  source: "foundation-sec" | "sentinel-local";
  containment?: ContainmentAction;
};

export type McpInteraction = {
  id: string;
  timestamp: string;
  agentId: string;
  agentName: string;
  sessionId: string;
  sourceIp: string;
  user: string;
  method: string;
  toolName?: string;
  summary: string;
  params: Record<string, unknown>;
  rawJsonRpc: string;
  riskScore: number;
  riskLevel: RiskLevel;
  detections: DetectionHit[];
  primaryCategory: DetectionCategory;
  simulated?: boolean;
};

export type DetectionRule = {
  id: string;
  name: string;
  category: DetectionCategory;
  severity: RiskLevel;
  description: string;
  mitre: MitreMapping[];
  spl: string;
};
