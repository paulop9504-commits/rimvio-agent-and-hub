export const mvpCopy = {
  integrationBanner:
    "API 스텁 — 백엔드·AI 팀이 같은 contract로 구현하면 이 화면이 live 데이터로 전환됩니다.",
  join: {
    title: "Rimvio Hub에 참여하기",
    lead: "Creator · Developer · Marketplace — 역할에 맞는 입구를 고르세요.",
    center: "RIMVIO HUB",
    pipeline:
      "Creator → Domain Knowledge → Rimvio Agent → Capability → Hub → Main Agent",
  },
  domain: {
    title: "Domain Builder",
    lead: "실제 웹사이트를 열고 화면 요소의 의미를 가르칩니다. Capability는 Rimvio Agent가 Domain Knowledge에서 조립합니다.",
    urlPlaceholder: "https://www.coupang.com",
    analyze: "사이트 열기",
    backendSlot: "Browser Runtime · POST /api/browser/sessions",
    aiSlot: "Vision · Semantic 제안 → Agent Capability 조립",
  },
  instruction: {
    title: "Instruction Builder",
    lead: "자연어로 업무 방법을 설명하면 실행 가능한 단계와 비교 규칙으로 구조화합니다.",
    nlPlaceholder:
      "예: 쿠팡에서 생수를 검색하고, 500ml 기준 가격·배송비를 포함해 가성비 순으로 비교한다.",
    compile: "Instruction 컴파일",
    backendSlot: "POST /api/instructions/compile · Instruction CRUD",
    aiSlot: "NL → steps[] · compareRules",
  },
  publish: {
    title: "Capability & Publish",
    lead: "Developer Capability와 Creator Instruction·Domain을 묶어 Hub에 게시합니다.",
    publish: "Release 게시",
    backendSlot: "POST /api/release-packages · Supabase RLS",
  },
  workspace: {
    title: "Agent Execution Workspace",
    lead: "Agent가 Hub 자산을 조합해 브라우저에서 실행하고 결과·근거를 표시합니다.",
    run: "Agent 실행",
    defaultUtterance: "쿠팡에서 생수를 찾아 조건에 맞게 비교해 줘.",
    backendSlot: "POST /api/agent/run · Browser Runtime · GET /api/agent/runs/:id",
    approve: "구매 준비 승인",
    compareTitle: "비교 결과",
  },
} as const;
