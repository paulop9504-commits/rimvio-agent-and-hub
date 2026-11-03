/** UX Design — principles & job stories (MVP). */

export type UxPrinciple = {
  id: string;
  titleKo: string;
  bodyKo: string;
};

export const hubUxPrinciples: UxPrinciple[] = [
  {
    id: "one-focus",
    titleKo: "한 화면 · 한 Primary CTA",
    bodyKo: "지도·Studio·Workspace는 ‘설명’만 하고, 편집·실행은 전용 화면에서 한다.",
  },
  {
    id: "wayfinding",
    titleKo: "길 잃으면 /join",
    bodyKo: "마켓플레이스(/)와 역할 입구(/join)를 분리해 ‘뭐 하고 싶은지’부터 고른다.",
  },
  {
    id: "trust",
    titleKo: "Evidence before Commit",
    bodyKo: "비교 근거·실행 로그를 보여주고, 결제·구매는 반드시 사용자 승인.",
  },
  {
    id: "separate-assets",
    titleKo: "Domain · Instruction · Capability 분리",
    bodyKo: "Creator와 Developer 자산을 Release package로만 묶는다 — 데이터 합치지 않음.",
  },
  {
    id: "progressive",
    titleKo: "점진적 공개",
    bodyKo: "Analytics·Settings·Follow는 MVP에서 비활성 — 핵심 loop만 선명하게.",
  },
];

export type UxJourneyStage = {
  stageKo: string;
  userFeelingKo: string;
  screenRoute: string;
};

export const hubMvpJourney: UxJourneyStage[] = [
  { stageKo: "발견", userFeelingKo: "Hub에 뭐가 있는지 안다", screenRoute: "/" },
  { stageKo: "방향", userFeelingKo: "내 역할에 맞는 입구를 찾는다", screenRoute: "/join" },
  { stageKo: "기여", userFeelingKo: "Domain/Instruction/Capability를 만든다", screenRoute: "/creator/domain" },
  { stageKo: "연결", userFeelingKo: "Release로 Hub에 올린다", screenRoute: "/developer/publish" },
  { stageKo: "실행", userFeelingKo: "Agent 결과를 검증한다", screenRoute: "/workspace" },
];
