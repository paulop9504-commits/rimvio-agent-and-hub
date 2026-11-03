"use client";

import { createContext, useContext, useMemo, useState } from "react";

type HubSearchContextValue = {
  query: string;
  setQuery: (value: string) => void;
};

const HubSearchContext = createContext<HubSearchContextValue | null>(null);

export function HubSearchProvider({ children }: { children: React.ReactNode }) {
  const [query, setQuery] = useState("");
  const value = useMemo(() => ({ query, setQuery }), [query]);
  return <HubSearchContext.Provider value={value}>{children}</HubSearchContext.Provider>;
}

export function useHubSearch(): HubSearchContextValue {
  const ctx = useContext(HubSearchContext);
  if (!ctx) {
    throw new Error("useHubSearch must be used within HubSearchProvider");
  }
  return ctx;
}
