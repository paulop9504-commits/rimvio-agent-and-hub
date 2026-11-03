"use client";

import { useMemo, useState } from "react";
import { HubAssetCard } from "@/components/hub/hub-asset-card";
import { useHubSearch } from "@/components/hub/hub-search-context";
import { HubEmptyState } from "@/components/hub/hub-empty-state";
import { hubCopy } from "@/lib/hub/copy-ko";
import {
  filterCatalog,
  searchCatalog,
  type HubCatalogItem,
  type HubCatalogKind,
} from "@/lib/hub/catalog";

type TabId = "all" | HubCatalogKind;

const TABS: { id: TabId; label: string }[] = [
  { id: "all", label: hubCopy.home.tabAll },
  { id: "instruction", label: hubCopy.home.tabInstruction },
  { id: "capability", label: hubCopy.home.tabCapability },
  { id: "tool", label: hubCopy.home.tabTool },
  { id: "domain", label: hubCopy.home.tabDomain },
  { id: "runtime", label: hubCopy.home.tabRuntime },
  { id: "harness", label: hubCopy.home.tabHarness },
];

export function HubCatalogGrid({
  items,
  hideTabs = false,
}: {
  items: HubCatalogItem[];
  hideTabs?: boolean;
}) {
  const { query } = useHubSearch();
  const [tab, setTab] = useState<TabId>("all");

  const filtered = useMemo(() => {
    if (hideTabs) {
      return items;
    }
    const byTab = filterCatalog(items, tab);
    return searchCatalog(byTab, query);
  }, [items, tab, query, hideTabs]);

  return (
    <section className={hideTabs ? "" : "mt-8"}>
      {!hideTabs ? (
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-800/80 pb-3">
          <div className="flex flex-wrap gap-1">
            {TABS.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`rounded-lg px-3 py-1.5 text-sm transition ${
                  tab === t.id
                    ? "bg-zinc-800 font-medium text-zinc-100"
                    : "text-zinc-500 hover:bg-zinc-900 hover:text-zinc-300"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
          <span className="text-xs text-zinc-600">{hubCopy.home.sortNewest}</span>
        </div>
      ) : null}
      {query.trim() && !hideTabs ? (
        <p className="mt-3 text-xs text-zinc-600">
          「{query.trim()}」 · {filtered.length}건
        </p>
      ) : null}
      {filtered.length === 0 ? (
        <div className={hideTabs ? "py-6" : "mt-6"}>
          <HubEmptyState
            message={query.trim() ? hubCopy.home.noSearchResults : hubCopy.empty.actions}
          />
        </div>
      ) : (
        <ul className={`grid gap-4 sm:grid-cols-2 xl:grid-cols-3 ${hideTabs ? "" : "mt-6"}`}>
          {filtered.map((item) => (
            <li key={`${item.kind}-${item.id}`}>
              <HubAssetCard item={item} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
