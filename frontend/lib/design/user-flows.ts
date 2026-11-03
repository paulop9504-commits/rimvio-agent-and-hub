/** User Flow — screen transition SSOT. */

export type FlowStep = {
  order: number;
  labelKo: string;
  route: string;
  actionKo?: string;
};

export type UserFlow = {
  id: string;
  titleKo: string;
  personaKo: string;
  goalKo: string;
  mvp: boolean;
  steps: FlowStep[];
};

export const hubUserFlows: UserFlow[] = [
  {
    id: "mvp-coupang-compare",
    titleKo: "MVP · 쿠팡 생수 비교",
    personaKo: "User",
    goalKo: "조건에 맞는 상품 비교 결과 확인 (구매는 승인 후)",
    mvp: true,
    steps: [
      { order: 1, labelKo: "Hub에서 Capability 발견", route: "/", actionKo: "검색 · 컬렉션" },
      { order: 2, labelKo: "또는 참여 지도에서 Workspace", route: "/join", actionKo: "Open" },
      { order: 3, labelKo: "요청 입력", route: "/workspace", actionKo: "Agent 실행" },
      { order: 4, labelKo: "비교표 · 근거 확인", route: "/workspace", actionKo: "결과 검토" },
      { order: 5, labelKo: "구매 준비 승인", route: "/workspace", actionKo: "승인 (Field)" },
      { order: 6, labelKo: "실행 기록", route: "/runs", actionKo: "Evidence" },
    ],
  },
  {
    id: "creator-publish",
    titleKo: "Creator · Instruction 게시",
    personaKo: "Creator",
    goalKo: "Domain + Instruction을 검증 후 Hub에 연결",
    mvp: true,
    steps: [
      { order: 1, labelKo: "사이트 분석", route: "/creator/domain", actionKo: "URL 분석" },
      { order: 2, labelKo: "Instruction 작성", route: "/creator/instruction", actionKo: "컴파일" },
      { order: 3, labelKo: "Developer와 Release 묶음", route: "/developer/publish", actionKo: "게시" },
    ],
  },
  {
    id: "developer-capability",
    titleKo: "Developer · Capability 등록",
    personaKo: "Developer",
    goalKo: "Browser Capability 등록 및 manifest",
    mvp: true,
    steps: [
      { order: 1, labelKo: "Action / Capability 등록", route: "/actions/new" },
      { order: 2, labelKo: "Publish bundle", route: "/developer/publish" },
      { order: 3, labelKo: "Discovery 노출", route: "/", actionKo: "Hub 검색" },
    ],
  },
  {
    id: "first-visit",
    titleKo: "첫 방문 · 역할 선택",
    personaKo: "All",
    goalKo: "어디서 시작할지 1분 안에 결정",
    mvp: true,
    steps: [
      { order: 1, labelKo: "Hub Home", route: "/" },
      { order: 2, labelKo: "생태계 지도", route: "/join", actionKo: "Creator / Dev / Discover" },
      { order: 3, labelKo: "해당 Studio 진입", route: "/creator/domain", actionKo: "Open →" },
    ],
  },
];
