export function ArchitectureDiagram({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 900 360"
      className={className}
      role="img"
      aria-label="Sentinel Mesh architecture: AI agents call the Splunk MCP Server, telemetry lands in Splunk, the detection engine scores each interaction, Foundation-Sec triages flagged events, and analysts review verdicts in the console."
    >
      <defs>
        <linearGradient id="ad-edge" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="hsl(168 84% 42%)" stopOpacity="0.2" />
          <stop offset="100%" stopColor="hsl(199 89% 48%)" stopOpacity="0.8" />
        </linearGradient>
        <marker
          id="ad-arrow"
          markerWidth="8"
          markerHeight="8"
          refX="6"
          refY="4"
          orient="auto"
        >
          <path d="M0,0 L8,4 L0,8 Z" fill="hsl(199 89% 55%)" />
        </marker>
      </defs>

      {[
        { x: 30, y: 140, w: 150, title: "AI Agents", sub: "Copilots & assistants" },
        { x: 220, y: 140, w: 150, title: "Splunk MCP Server", sub: "JSON-RPC (GA Feb 2026)" },
        { x: 410, y: 140, w: 150, title: "Splunk Index", sub: "index=mcp via STRT TA" },
        { x: 600, y: 60, w: 270, title: "Sentinel Mesh Engine", sub: "Risk scoring + detection rules" },
        { x: 600, y: 220, w: 270, title: "Foundation-Sec Model", sub: "Explainable triage verdict" },
      ].map((n, i) => (
        <g key={i}>
          <rect
            x={n.x}
            y={n.y}
            width={n.w}
            height={64}
            rx={12}
            fill="hsl(222 44% 9%)"
            stroke="hsl(217 33% 24%)"
          />
          <text
            x={n.x + n.w / 2}
            y={n.y + 27}
            textAnchor="middle"
            fill="hsl(210 40% 96%)"
            fontSize="15"
            fontWeight="600"
          >
            {n.title}
          </text>
          <text
            x={n.x + n.w / 2}
            y={n.y + 47}
            textAnchor="middle"
            fill="hsl(215 20% 65%)"
            fontSize="11"
          >
            {n.sub}
          </text>
        </g>
      ))}

      <g stroke="url(#ad-edge)" strokeWidth="2.5" fill="none" markerEnd="url(#ad-arrow)">
        <path d="M180 172 H214" />
        <path d="M370 172 H404" />
        <path d="M560 168 C 580 150, 580 110, 596 96" />
        <path d="M560 176 C 580 200, 580 240, 596 252" />
        <path d="M735 124 V 216" markerEnd="" strokeDasharray="4 4" />
      </g>

      <g>
        <rect
          x={330}
          y={300}
          width={240}
          height={44}
          rx={10}
          fill="hsl(168 84% 42% / 0.08)"
          stroke="hsl(168 84% 42% / 0.4)"
        />
        <text x={450} y={327} textAnchor="middle" fill="hsl(168 84% 62%)" fontSize="13" fontWeight="600">
          Analyst Console - live verdicts
        </text>
      </g>
      <path
        d="M735 284 C 735 300, 600 320, 572 322"
        stroke="url(#ad-edge)"
        strokeWidth="2.5"
        fill="none"
        markerEnd="url(#ad-arrow)"
      />
    </svg>
  );
}
