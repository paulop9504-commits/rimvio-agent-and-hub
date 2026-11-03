"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { HubCatalogIcon } from "@/components/hub/hub-catalog-icon";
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
  { id: "domain", label: hubCopy.home.tabDomain },
  { id: "runtime", label: hubCopy.home.tabRuntime },
];

function formatRelative(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  if (days < 1) {
    return "오늘";
  }
  if (days === 1) {
    return "1일 전";
  }
  return `${days}일 전`;
}

function formatUseCount(count: number): string {
  if (count >= 1000) {
    return `${(count / 1000).toFixed(1).replace(/\.0$/, "")}k`;
  }
  return String(count);
}

function CatalogCard({ item }: { item: HubCatalogItem }) {
  return (
    <Link
      href={item.href}
      className="group flex min-h-[220px] flex-col rounded-xl border border-zinc-800 bg-zinc-900/50 p-4 shadow-sm transition hover:border-zinc-700 hover:bg-zinc-900"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-800 bg-zinc-950">
          <HubCatalogIcon icon={item.icon} />
        </div>
        <div className="flex flex-col items-end gap-1">
          <span
            className={
              item.published
                ? "rounded-md border border-emerald-900/60 bg-emerald-950/40 px-2 py-0.5 text-[11px] font-medium text-emerald-400/90"
                : "rounded-md border border-zinc-700 bg-zinc-950 px-2 py-0.5 text-[11px] text-zinc-500"
            }
          >
            {item.published ? hubCopy.home.published : hubCopy.home.draft}
          </span>
          {item.isDemo ? (
            <span className="text-[10px] text-zinc-600">{hubCopy.home.demoBadge}</span>
          ) : null}
        </div>
      </div>
      <h3 className="mt-3 text-[15px] font-medium leading-snug text-zinc-100 group-hover:text-white">
        {item.title}
      </h3>
      <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-zinc-500">
        {item.description}
      </p>
      <div className="mt-3 flex flex-wrap gap-1.5">
        {item.tags.map((tag) => (
          <span
            key={tag}
            className="rounded-md bg-zinc-800/80 px-2 py-0.5 text-[11px] text-zinc-400"
          >
            {tag}
          </span>
        ))}
      </div>
      <div className="mt-auto flex items-center justify-between gap-2 pt-4 text-[11px] text-zinc-600">
        <span>{item.authorLabel}</span>
        <span className="flex items-center gap-2">
          {item.useCount != null ? (
            <span className="tabular-nums text-zinc-500">
              {formatUseCount(item.useCount)} {hubCopy.home.uses}
            </span>
          ) : null}
          <span>{formatRelative(item.updatedAt)}</span>
        </span>
      </div>
    </Link>
  );
}

export function HubCatalogGrid({ items }: { items: HubCatalogItem[] }) {
  const { query } = useHubSearch();
  const [tab, setTab] = useState<TabId>("all");

  const filtered = useMemo(() => {
    const byTab = filterCatalog(items, tab);
    return searchCatalog(byTab, query);
  }, [items, tab, query]);

  return (
    <section className="mt-8">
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
      {query.trim() ? (
        <p className="mt-3 text-xs text-zinc-600">
          「{query.trim()}」 · {filtered.length}건
        </p>
      ) : null}
      {filtered.length === 0 ? (
        <div className="mt-6">
          <HubEmptyState
            message={query.trim() ? hubCopy.home.noSearchResults : hubCopy.empty.actions}
          />
        </div>
      ) : (
        <ul className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((item) => (
            <li key={`${item.kind}-${item.id}`}>
              <CatalogCard item={item} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
