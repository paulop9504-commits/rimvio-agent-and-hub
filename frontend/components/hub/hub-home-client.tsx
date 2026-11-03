"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { HubAssetCard } from "@/components/hub/hub-asset-card";
import { HubCategoryChips, type HubCategoryTab } from "@/components/hub/hub-category-chips";
import { HubCatalogGrid } from "@/components/hub/hub-catalog-grid";
import { HubCollectionsRow } from "@/components/hub/hub-collections-row";
import Link from "next/link";
import { HubHomeHero } from "@/components/hub/hub-home-hero";
import { HubHomeRightRail } from "@/components/hub/hub-home-right-rail";
import { useHubSearch } from "@/components/hub/hub-search-context";
import { itemMatchesHubCollection } from "@/lib/hub/collection-match";
import { hubCopy } from "@/lib/hub/copy-ko";
import { hubRecommendedCollections } from "@/lib/hub/home-meta";
import {
  countHubCategoryCounts,
  filterCatalog,
  filterCatalogByCollection,
  searchCatalog,
  type HubCatalogItem,
  type HubCategoryCounts,
  type HubCatalogKind,
} from "@/lib/hub/catalog";

const KIND_TABS: HubCatalogKind[] = [
  "instruction",
  "capability",
  "action",
  "tool",
  "domain",
  "runtime",
  "harness",
];

function parseCategoryTab(value: string | null): HubCategoryTab {
  if (!value || value === "all") {
    return "all";
  }
  if (KIND_TABS.includes(value as HubCatalogKind)) {
    return value as HubCategoryTab;
  }
  return "all";
}

export function HubHomeClient({
  items,
  registerHref,
}: {
  items: HubCatalogItem[];
  registerHref: string;
}) {
  const { query } = useHubSearch();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [tab, setTab] = useState<HubCategoryTab>(() =>
    parseCategoryTab(searchParams.get("kind")),
  );
  const [collectionId, setCollectionId] = useState<string | null>(() =>
    searchParams.get("collection"),
  );

  const syncUrl = useCallback(
    (nextTab: HubCategoryTab, nextCollection: string | null) => {
      const params = new URLSearchParams(searchParams.toString());
      if (nextTab === "all") {
        params.delete("kind");
      } else {
        params.set("kind", nextTab);
      }
      if (!nextCollection) {
        params.delete("collection");
      } else {
        params.set("collection", nextCollection);
      }
      const qs = params.toString();
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    },
    [pathname, router, searchParams],
  );

  useEffect(() => {
    setTab(parseCategoryTab(searchParams.get("kind")));
    setCollectionId(searchParams.get("collection"));
  }, [searchParams]);

  const collectionScoped = useMemo(
    () =>
      filterCatalogByCollection(items, collectionId, itemMatchesHubCollection),
    [items, collectionId],
  );

  const categoryCounts: HubCategoryCounts = useMemo(
    () => countHubCategoryCounts(collectionScoped),
    [collectionScoped],
  );

  const collectionCounts = useMemo(() => {
    const map: Record<string, number> = {};
    for (const collection of hubRecommendedCollections) {
      map[collection.id] = items.filter((item) =>
        itemMatchesHubCollection(item, collection.id),
      ).length;
    }
    return map;
  }, [items]);

  const filtered = useMemo(() => {
    const byTab = filterCatalog(collectionScoped, tab);
    return searchCatalog(byTab, query);
  }, [collectionScoped, tab, query]);

  const popular = useMemo(() => {
    const withBadge = filtered.filter((i) => i.badge != null || i.kind === "tool");
    const base = withBadge.length >= 4 ? withBadge : filtered;
    return base.slice(0, 4);
  }, [filtered]);

  const activeCollectionTitle = hubRecommendedCollections.find((c) => c.id === collectionId)?.title;

  function onTabChange(next: HubCategoryTab) {
    setTab(next);
    syncUrl(next, collectionId);
  }

  function onCollectionChange(next: string | null) {
    setCollectionId(next);
    syncUrl(tab, next);
  }

  return (
    <div className="flex flex-col gap-8 xl:flex-row xl:items-start">
      <div className="min-w-0 flex-1">
        <HubHomeHero />
        <p className="mt-4 text-sm text-zinc-500">
          처음이신가요?{" "}
          <Link href="/join" className="font-medium text-violet-300 hover:text-violet-200">
            생태계 지도에서 참여하기 →
          </Link>
        </p>
        <div className="mt-6">
          <HubCategoryChips active={tab} counts={categoryCounts} onChange={onTabChange} />
        </div>
        {activeCollectionTitle ? (
          <p className="mt-3 text-sm text-zinc-500">
            {hubCopy.home.collectionActive}:{" "}
            <span className="text-violet-200">{activeCollectionTitle}</span>
          </p>
        ) : null}
        <section className="mt-8">
          <h2 className="mb-4 text-lg font-semibold text-zinc-100">{hubCopy.home.popularAssets}</h2>
          {popular.length === 0 ? (
            <p className="text-sm text-zinc-500">{hubCopy.home.noSearchResults}</p>
          ) : (
            <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-2 xl:grid-cols-4">
              {popular.map((item) => (
                <li key={`pop-${item.kind}-${item.id}`}>
                  <HubAssetCard item={item} compact />
                </li>
              ))}
            </ul>
          )}
        </section>
        <div className="mt-10">
          <HubCollectionsRow
            activeCollectionId={collectionId}
            collectionCounts={collectionCounts}
            onSelect={onCollectionChange}
          />
        </div>
        <div className="mt-10">
          <h2 className="mb-4 text-lg font-semibold text-zinc-100">
            {hubCopy.home.allAssets}
            {query.trim() || tab !== "all" || collectionId ? (
              <span className="ml-2 text-sm font-normal text-zinc-500">({filtered.length})</span>
            ) : null}
          </h2>
          <HubCatalogGrid items={filtered} hideTabs />
        </div>
        <div className="mt-10 xl:hidden">
          <HubHomeRightRail registerHref={registerHref} />
        </div>
      </div>
      <HubHomeRightRail registerHref={registerHref} className="hidden xl:flex" />
    </div>
  );
}
