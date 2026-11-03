import type { HubCatalogItem } from "@/lib/hub/catalog";

const KEYWORDS: Record<string, string[]> = {
  travel: ["travel", "maps", "compare", "flight", "calendar"],
  automation: ["productivity", "data", "calendar", "cart", "e-commerce"],
  dev: ["search", "action", "capability", "general"],
  business: ["commerce", "data", "compare"],
};

export function itemMatchesHubCollection(item: HubCatalogItem, collectionId: string): boolean {
  if (item.collectionIds?.includes(collectionId)) {
    return true;
  }
  const keywords = KEYWORDS[collectionId];
  if (!keywords) {
    return false;
  }
  const haystack = [item.title, item.description, ...item.tags, item.kind].join(" ").toLowerCase();
  return keywords.some((word) => haystack.includes(word.toLowerCase()));
}

export function countItemsInCollection(
  items: HubCatalogItem[],
  collectionId: string,
): number {
  return items.filter((item) => itemMatchesHubCollection(item, collectionId)).length;
}
