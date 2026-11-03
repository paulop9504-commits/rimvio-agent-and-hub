import type { ActionWithCapability } from "@/lib/server/actions";
import type { Capability } from "@/lib/types/domain";
import { hubSeedCatalogItems } from "@/lib/hub/hub-seed-catalog";

export type HubCatalogKind = "instruction" | "capability" | "action" | "domain" | "runtime";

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
  /** Hub UI preview — not registry SSOT */
  isDemo?: boolean;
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
  if (tab === "domain" || tab === "runtime") {
    return [];
  }
  if (tab === "instruction") {
    return items.filter((i) => i.kind === "instruction");
  }
  if (tab === "capability") {
    return items.filter((i) => i.kind === "capability");
  }
  return items.filter((i) => i.kind === "action");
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

export function countCatalogByKind(items: HubCatalogItem[]): {
  total: number;
  instruction: number;
  capability: number;
  domain: number;
} {
  return {
    total: items.length,
    instruction: items.filter((i) => i.kind === "instruction").length,
    capability: items.filter((i) => i.kind === "capability").length,
    domain: items.filter((i) => i.kind === "domain").length,
  };
}
