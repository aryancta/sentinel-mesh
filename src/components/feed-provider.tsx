"use client";

import * as React from "react";
import { seedInteractions } from "@/lib/seed";
import { makeBenignInteraction } from "@/lib/live-feed";
import type { McpInteraction } from "@/lib/types";

type FeedContextValue = {
  interactions: McpInteraction[];
  live: boolean;
  setLive: (v: boolean) => void;
  pushInteraction: (i: McpInteraction) => void;
  lastPushedId: string | null;
};

const FeedContext = React.createContext<FeedContextValue | null>(null);

export function useFeed() {
  const ctx = React.useContext(FeedContext);
  if (!ctx) throw new Error("useFeed must be used within FeedProvider");
  return ctx;
}

export function FeedProvider({ children }: { children: React.ReactNode }) {
  const [interactions, setInteractions] =
    React.useState<McpInteraction[]>(seedInteractions);
  const [live, setLive] = React.useState(true);
  const [lastPushedId, setLastPushedId] = React.useState<string | null>(null);

  const pushInteraction = React.useCallback((i: McpInteraction) => {
    setInteractions((prev) => [i, ...prev].slice(0, 200));
    setLastPushedId(i.id);
  }, []);

  React.useEffect(() => {
    if (!live) return;
    const interval = setInterval(() => {
      setInteractions((prev) => [makeBenignInteraction(), ...prev].slice(0, 200));
    }, 6500);
    return () => clearInterval(interval);
  }, [live]);

  return (
    <FeedContext.Provider
      value={{ interactions, live, setLive, pushInteraction, lastPushedId }}
    >
      {children}
    </FeedContext.Provider>
  );
}
