import Link from "next/link";
import { Logo } from "./logo";

export function SiteFooter() {
  return (
    <footer className="border-t border-border/60">
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-10 sm:px-6 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-2.5">
          <Logo className="size-6" />
          <div>
            <p className="text-sm font-semibold">Sentinel Mesh</p>
            <p className="text-xs text-muted-foreground">
              MCP threat detection and triage, native to Splunk.
            </p>
          </div>
        </div>
        <nav className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted-foreground">
          <Link href="/dashboard" className="hover:text-foreground">
            Live Feed
          </Link>
          <Link href="/simulator" className="hover:text-foreground">
            Attack Simulator
          </Link>
          <Link href="/detections" className="hover:text-foreground">
            Detections
          </Link>
          <Link href="/settings" className="hover:text-foreground">
            Settings
          </Link>
        </nav>
        <p className="text-xs text-muted-foreground">
          Built for the Splunk Agentic Ops Hackathon.
        </p>
      </div>
    </footer>
  );
}
