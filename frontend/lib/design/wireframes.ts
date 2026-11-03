/** Wireframe — layout zones per screen (뼈대 SSOT). */

export type WireframeBlock = {
  id: string;
  labelKo: string;
  /** Tailwind height hint for preview */
  span: "full" | "half" | "third" | "quarter";
  variant: "hero" | "nav" | "list" | "panel" | "rail" | "map" | "form" | "table";
};

export type WireframeScreen = {
  route: string;
  titleKo: string;
  viewport: "desktop" | "responsive";
  blocks: WireframeBlock[];
};

export const hubWireframes: WireframeScreen[] = [
  {
    route: "/",
    titleKo: "Hub Home",
    viewport: "responsive",
    blocks: [
      { id: "shell-side", labelKo: "Global Nav (240px)", span: "quarter", variant: "nav" },
      { id: "shell-top", labelKo: "Search + 알림 + Avatar", span: "full", variant: "nav" },
      { id: "hero", labelKo: "Hero + 검색 + Orbit", span: "full", variant: "hero" },
      { id: "chips", labelKo: "Category Chips", span: "full", variant: "list" },
      { id: "popular", labelKo: "인기 자산 4-col", span: "full", variant: "list" },
      { id: "collections", labelKo: "추천 컬렉션", span: "full", variant: "list" },
      { id: "grid", labelKo: "모든 자산 Grid", span: "full", variant: "list" },
      { id: "rail", labelKo: "Right Rail (xl+)", span: "quarter", variant: "rail" },
    ],
  },
  {
    route: "/join",
    titleKo: "참여하기 · 지도",
    viewport: "desktop",
    blocks: [
      { id: "map", labelKo: "Hub 중심 노드 + 분기", span: "full", variant: "map" },
      { id: "detail", labelKo: "선택 노드 Detail + Open", span: "third", variant: "panel" },
    ],
  },
  {
    route: "/creator/domain",
    titleKo: "Website Knowledge",
    viewport: "responsive",
    blocks: [
      { id: "banner", labelKo: "Integration Banner", span: "full", variant: "panel" },
      { id: "url", labelKo: "URL + 분석 CTA", span: "full", variant: "form" },
      { id: "json", labelKo: "분석 결과 JSON", span: "full", variant: "panel" },
    ],
  },
  {
    route: "/creator/instruction",
    titleKo: "Instruction Builder",
    viewport: "responsive",
    blocks: [
      { id: "meta", labelKo: "domainId · title", span: "half", variant: "form" },
      { id: "nl", labelKo: "자연어 + Compile", span: "half", variant: "form" },
      { id: "steps", labelKo: "Steps + compareRules", span: "full", variant: "panel" },
    ],
  },
  {
    route: "/developer/publish",
    titleKo: "Capability & Publish",
    viewport: "responsive",
    blocks: [
      { id: "ids", labelKo: "Domain · Instruction · Capability IDs", span: "full", variant: "form" },
      { id: "cta", labelKo: "Discovery · Publish", span: "full", variant: "form" },
    ],
  },
  {
    route: "/workspace",
    titleKo: "Agent Workspace",
    viewport: "responsive",
    blocks: [
      { id: "req", labelKo: "Utterance + Run", span: "full", variant: "form" },
      { id: "status", labelKo: "Stage · runId", span: "half", variant: "panel" },
      { id: "compare", labelKo: "비교표 + 근거", span: "half", variant: "table" },
      { id: "approve", labelKo: "Human Approval", span: "full", variant: "panel" },
    ],
  },
];
