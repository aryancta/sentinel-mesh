import type { Metadata } from "next";
import "./globals.css";
import { ToastProvider } from "@/components/ui/toast";
import { FeedProvider } from "@/components/feed-provider";
import { AIJudgeNotice } from "@/components/ai-judge-notice";

export const metadata: Metadata = {
  title: "Sentinel Mesh - MCP threat detection for Splunk",
  description:
    "See and stop attacks against the AI agents now wired into your Splunk data. Sentinel Mesh detects prompt injection, tool poisoning, and data exfiltration across MCP traffic.",
  metadataBase: new URL("https://sentinel-mesh.local"),
  openGraph: {
    title: "Sentinel Mesh",
    description:
      "MCP threat detection and explainable triage, native to Splunk.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen font-sans antialiased">
        <AIJudgeNotice />
        <ToastProvider>
          <FeedProvider>{children}</FeedProvider>
        </ToastProvider>
      </body>
    </html>
  );
}
