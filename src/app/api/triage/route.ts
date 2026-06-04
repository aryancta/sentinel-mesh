import { NextResponse } from "next/server";
import { buildTriagePrompt, localVerdict } from "@/lib/triage";
import type { McpInteraction, ThreatVerdict } from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Body = { interaction?: McpInteraction };

// Calls a Splunk hosted Foundation-Sec model exposed through an
// OpenAI-compatible chat endpoint. The judge supplies the endpoint and token
// from the Settings panel; nothing is ever stored server side.
async function callFoundationSec(
  interaction: McpInteraction,
  endpoint: string,
  token: string
): Promise<ThreatVerdict | null> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 12_000);
  try {
    const res = await fetch(endpoint, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        authorization: `Bearer ${token}`,
      },
      signal: controller.signal,
      body: JSON.stringify({
        model: "foundation-sec-1.1-8b-instruct",
        temperature: 0.1,
        messages: [
          {
            role: "system",
            content:
              "You are Foundation-Sec, a security triage model. Respond with strict JSON only.",
          },
          { role: "user", content: buildTriagePrompt(interaction) },
        ],
      }),
    });
    if (!res.ok) return null;
    const data = await res.json();
    const content: string | undefined =
      data?.choices?.[0]?.message?.content ?? data?.content ?? data?.output;
    if (!content) return null;
    const jsonStart = content.indexOf("{");
    const jsonEnd = content.lastIndexOf("}");
    if (jsonStart < 0 || jsonEnd < 0) return null;
    const parsed = JSON.parse(content.slice(jsonStart, jsonEnd + 1));
    // Keep containment from our deterministic mapping so analysts always get
    // an actionable next step grounded in the rule pack.
    const local = localVerdict(interaction);
    return {
      summary: parsed.summary ?? local.summary,
      whatHappened: parsed.whatHappened ?? local.whatHappened,
      whySuspicious: parsed.whySuspicious ?? local.whySuspicious,
      mitre: Array.isArray(parsed.mitre) && parsed.mitre.length ? parsed.mitre : local.mitre,
      recommendedResponse: parsed.recommendedResponse ?? local.recommendedResponse,
      confidence:
        typeof parsed.confidence === "number" ? parsed.confidence : local.confidence,
      source: "foundation-sec",
      containment: local.containment,
    };
  } catch {
    return null;
  } finally {
    clearTimeout(timeout);
  }
}

export async function POST(req: Request) {
  let body: Body;
  try {
    body = (await req.json()) as Body;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const interaction = body.interaction;
  if (!interaction || !interaction.id) {
    return NextResponse.json(
      { error: "Missing interaction in request body" },
      { status: 400 }
    );
  }

  const endpoint = req.headers.get("x-foundation-sec-endpoint")?.trim();
  const token = req.headers.get("x-foundation-sec-token")?.trim();

  if (endpoint && token) {
    const hosted = await callFoundationSec(interaction, endpoint, token);
    if (hosted) {
      return NextResponse.json({ verdict: hosted, mode: "foundation-sec" });
    }
    // Fell through: endpoint failed or timed out. Degrade gracefully.
    return NextResponse.json({
      verdict: localVerdict(interaction),
      mode: "sentinel-local",
      note: "Hosted model unreachable. Showing the grounded local verdict.",
    });
  }

  return NextResponse.json({
    verdict: localVerdict(interaction),
    mode: "sentinel-local",
  });
}
