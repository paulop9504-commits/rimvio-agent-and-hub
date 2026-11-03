/** Demo catalog totals for Hub home chips (UI until live registry scale). */
export const hubDemoCategoryTotals = {
  total: 1248,
  instruction: 320,
  capability: 276,
  tool: 342,
  domain: 178,
  runtime: 96,
  harness: 86,
} as const;

export type HubCollectionCard = {
  id: string;
  title: string;
  assetCount: number;
  gradient: string;
};

export const hubRecommendedCollections: HubCollectionCard[] = [
  {
    id: "travel",
    title: "여행에 꼭 필요한 도구",
    assetCount: 12,
    gradient: "from-sky-900/80 via-indigo-950/90 to-violet-950/80",
  },
  {
    id: "automation",
    title: "업무 자동화",
    assetCount: 18,
    gradient: "from-zinc-800/90 via-slate-900/90 to-violet-950/70",
  },
  {
    id: "dev",
    title: "개발자를 위한 최고의 도구",
    assetCount: 24,
    gradient: "from-emerald-950/70 via-zinc-900/90 to-violet-950/80",
  },
  {
    id: "business",
    title: "비즈니스 성장을 위한 AI 도구",
    assetCount: 20,
    gradient: "from-violet-950/80 via-indigo-950/90 to-slate-900/90",
  },
];

export type HubCreatorSpotlight = {
  id: string;
  name: string;
  handle: string;
  usesLabel: string;
};

export const hubWeeklyCreators: HubCreatorSpotlight[] = [
  { id: "1", name: "AI_DevStudio", handle: "@ai_devstudio", usesLabel: "42.1k 사용" },
  { id: "2", name: "DataMaker", handle: "@datamaker", usesLabel: "28.6k 사용" },
  { id: "3", name: "TravelAI", handle: "@travelai", usesLabel: "19.4k 사용" },
];
