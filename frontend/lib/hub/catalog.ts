import type { ActionWithCapability } from "@/lib/server/actions";
import type { Capability } from "@/lib/types/domain";
import { hubSeedCatalogItems } from "@/lib/hub/hub-seed-catalog";

export type HubCatalogKind =
  | "instruction"
  | "capability"
  | "action"
  | "tool"
  | "domain"
  | "runtime"
  | "harness";

export type HubAssetBadge = "verified" | "popular" | "trending" | null;

export type HubCatalogIconKey =
  | "search"
  | "cart"
  | "calendar"
  | "capability"
  | "action"
  | "instruction"
  | "domain"
  | "generic";

export type HubCatalogItem = {
  id: string;
  kind: HubCatalogKind;
  icon: HubCatalogIconKey;
  title: string;
  description: string;
  href: string;
  tags: string[];
  published: boolean;
  updatedAt: string;
  authorLabel: string;
  useCount: number | null;
  rating?: number | null;
  badge?: HubAssetBadge;
  collectionIds?: string[];
  trustTier?: "community" | "tested" | "verified" | "trusted_publisher";
  /** Hub UI preview — not registry SSOT */
  isDemo?: boolean;
};

export type HubCategoryCounts = {
  total: number;
  instruction: number;
  capability: number;
  tool: number;
  domain: number;
  runtime: number;
  harness: number;
};

function iconForCapability(key: string): HubCatalogIconKey {
  if (key.includes("search")) {
    return "search";
  }
  if (key.includes("cart") || key.includes("commerce")) {
    return "cart";
  }
  return "capability";
}

function iconForAction(key: string): HubCatalogIconKey {
  if (key.includes("search")) {
    return "search";
  }
  if (key.includes("cart")) {
    return "cart";
  }
  return "action";
}

export function buildHubCatalog(
  capabilities: Capability[],
  actions: ActionWithCapability[],
  options?: { includeSeed?: boolean },
): HubCatalogItem[] {
  const capItems: HubCatalogItem[] = capabilities.map((cap) => ({
    id: cap.id,
    kind: "capability",
    icon: iconForCapability(cap.key),
    title: cap.title,
    description: cap.description ?? "Capability — Agent discovery 대상",
    href: `/capabilities/${cap.id}`,
    tags: ["Capability", cap.key.split(".")[0] ?? "general"],
    published: true,
    updatedAt: cap.updated_at,
    authorLabel: "내 Workspace",
    useCount: null,
    trustTier: "community",
  }));

  const actionItems: HubCatalogItem[] = actions.map((action) => ({
    id: action.id,
    kind: "action",
    icon: iconForAction(action.key),
    title: action.title,
    description: action.description ?? "Action Standard — 실행 계약",
    href: `/actions/${action.id}`,
    tags: ["Action", action.capability?.key?.split(".")[0] ?? "general"],
    published: true,
    updatedAt: action.updated_at,
    authorLabel: action.capability?.title ?? "Action",
    useCount: null,
    trustTier: "community",
  }));

  const merged = [...capItems, ...actionItems];
  const real = merged.sort(
    (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
  );

  if (options?.includeSeed === false) {
    return real;
  }

  const seeds = hubSeedCatalogItems().filter((seed) => !real.some((r) => r.id === seed.id));
  return [...real, ...seeds].sort(
    (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
  );
}

export function filterCatalog(
  items: HubCatalogItem[],
  tab: "all" | HubCatalogKind,
): HubCatalogItem[] {
  if (tab === "all") {
    return items;
  }
  if (tab === "tool") {
    return items.filter((i) => i.kind === "tool" || i.kind === "action");
  }
  if (tab === "domain" || tab === "runtime" || tab === "harness") {
    return items.filter((i) => i.kind === tab);
  }
  return items.filter((i) => i.kind === tab);
}

export function searchCatalog(items: HubCatalogItem[], query: string): HubCatalogItem[] {
  const q = query.trim().toLowerCase();
  if (!q) {
    return items;
  }
  return items.filter((item) => {
    const haystack = [
      item.title,
      item.description,
      item.authorLabel,
      ...item.tags,
      item.kind,
    ]
      .join(" ")
      .toLowerCase();
    return haystack.includes(q);
  });
}

export function countHubCategoryCounts(items: HubCatalogItem[]): HubCategoryCounts {
  const tool = items.filter((i) => i.kind === "tool" || i.kind === "action").length;
  return {
    total: items.length,
    instruction: items.filter((i) => i.kind === "instruction").length,
    capability: items.filter((i) => i.kind === "capability").length,
    tool,
    domain: items.filter((i) => i.kind === "domain").length,
    runtime: items.filter((i) => i.kind === "runtime").length,
    harness: items.filter((i) => i.kind === "harness").length,
  };
}

/** @deprecated use countHubCategoryCounts */
export function countCatalogByKind(items: HubCatalogItem[]) {
  const counts = countHubCategoryCounts(items);
  return {
    total: counts.total,
    instruction: counts.instruction,
    capability: counts.capability,
    domain: counts.domain,
  };
}

export function filterCatalogByCollection(
  items: HubCatalogItem[],
  collectionId: string | null,
  matchCollection: (item: HubCatalogItem, collectionId: string) => boolean,
): HubCatalogItem[] {
  if (!collectionId) {
    return items;
  }
  return items.filter((item) => matchCollection(item, collectionId));
}
