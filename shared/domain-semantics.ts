/** Semantic presets — Creator picks meaning, not automation code. */

export type DomainSemanticPreset = {
  key: string;
  labelKo: string;
  descriptionKo: string;
  defaultInteractions: ("click" | "type" | "select" | "read" | "scroll")[];
  /** Shopping MVP examples */
  category: "navigation" | "commerce" | "content" | "form" | "other";
};

export const DOMAIN_SEMANTIC_PRESETS: readonly DomainSemanticPreset[] = [
  {
    key: "product_search",
    labelKo: "상품 검색",
    descriptionKo: "검색어를 입력하는 영역",
    defaultInteractions: ["type", "read"],
    category: "commerce",
  },
  {
    key: "search_execute",
    labelKo: "검색 실행",
    descriptionKo: "검색을 시작하는 버튼",
    defaultInteractions: ["click"],
    category: "commerce",
  },
  {
    key: "product_identity",
    labelKo: "상품 식별",
    descriptionKo: "상품 이미지·제목 등 식별 정보",
    defaultInteractions: ["read", "click"],
    category: "commerce",
  },
  {
    key: "price",
    labelKo: "가격 정보",
    descriptionKo: "상품 가격 표시",
    defaultInteractions: ["read"],
    category: "commerce",
  },
  {
    key: "cart_add",
    labelKo: "장바구니 담기",
    descriptionKo: "상품을 장바구니에 추가",
    defaultInteractions: ["click"],
    category: "commerce",
  },
  {
    key: "purchase",
    labelKo: "구매 진행",
    descriptionKo: "결제·구매로 이어지는 CTA",
    defaultInteractions: ["click"],
    category: "commerce",
  },
  {
    key: "shipping",
    labelKo: "배송 조건",
    descriptionKo: "배송비·도착일 등 배송 정보",
    defaultInteractions: ["read"],
    category: "commerce",
  },
  {
    key: "generic_click",
    labelKo: "일반 클릭",
    descriptionKo: "의미를 직접 지정하는 클릭 요소",
    defaultInteractions: ["click"],
    category: "other",
  },
  {
    key: "generic_input",
    labelKo: "일반 입력",
    descriptionKo: "텍스트 입력 필드",
    defaultInteractions: ["type", "read"],
    category: "form",
  },
] as const;

export function findSemanticPreset(key: string): DomainSemanticPreset | undefined {
  return DOMAIN_SEMANTIC_PRESETS.find((p) => p.key === key);
}

/** Heuristic AI suggestion from runtime/DOM label (replace with vision model later). */
export function suggestSemanticKey(input: {
  nativeLabel: string;
  role?: string;
}): string {
  const t = input.nativeLabel.toLowerCase();
  const role = input.role?.toLowerCase() ?? "";
  if (role === "search" || /search|검색/.test(t)) {
    return /button|btn|submit|실행|검색$/.test(t) ? "search_execute" : "product_search";
  }
  if (/장바구니|cart/.test(t)) {
    return "cart_add";
  }
  if (/구매|buy|결제/.test(t)) {
    return "purchase";
  }
  if (/배송|도착|shipping/.test(t)) {
    return "shipping";
  }
  if (/원|₩|price|\$/.test(t)) {
    return "price";
  }
  if (role === "input" || role === "textarea") {
    return "generic_input";
  }
  if (role === "button") {
    return "generic_click";
  }
  return "generic_click";
}
