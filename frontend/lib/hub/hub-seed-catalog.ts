import type { HubCatalogItem } from "@/lib/hub/catalog";

/** Demo registry entries — UI preview until Creator Publish ships (not SSOT). */
export function hubSeedCatalogItems(): HubCatalogItem[] {
  const now = Date.now();
  const daysAgo = (d: number) => new Date(now - d * 86400000).toISOString();

  return [
    {
      id: "seed-instruction-coupang-search",
      kind: "instruction",
      icon: "search",
      title: "쿠팡 상품 검색",
      description: "쿠팡에서 상품을 검색하고 결과를 확인하는 Instruction",
      href: "/instructions",
      tags: ["E-commerce", "Search"],
      published: true,
      updatedAt: daysAgo(2),
      authorLabel: "Rimvio Official",
      useCount: 1240,
      isDemo: true,
    },
    {
      id: "seed-action-cart-add",
      kind: "action",
      icon: "cart",
      title: "장바구니 담기",
      description: "상품을 장바구니에 추가하는 Action",
      href: "/actions/new",
      tags: ["E-commerce", "Cart"],
      published: true,
      updatedAt: daysAgo(3),
      authorLabel: "Rimvio Official",
      useCount: 856,
      isDemo: true,
    },
    {
      id: "seed-instruction-calendar",
      kind: "instruction",
      icon: "calendar",
      title: "캘린더 일정 등록",
      description: "Google Calendar에 일정을 등록하는 Instruction",
      href: "/instructions",
      tags: ["Productivity", "Calendar"],
      published: true,
      updatedAt: daysAgo(4),
      authorLabel: "Rimvio Official",
      useCount: 723,
      isDemo: true,
    },
  ];
}
