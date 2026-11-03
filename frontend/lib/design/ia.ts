/** Information Architecture — menu & feature tree SSOT. */

export type IaAudience = "all" | "creator" | "developer" | "user" | "internal";

export type IaNode = {
  id: string;
  label: string;
  labelKo: string;
  href?: string;
  kind: "root" | "area" | "screen" | "feature";
  audience: IaAudience;
  children?: IaNode[];
  note?: string;
};

export const hubInformationArchitecture: IaNode = {
  id: "rimvio-hub",
  label: "Rimvio Hub",
  labelKo: "Rimvio Hub",
  kind: "root",
  audience: "all",
  children: [
    {
      id: "discover",
      label: "Discover",
      labelKo: "발견",
      kind: "area",
      audience: "all",
      children: [
        {
          id: "home",
          label: "Hub Home",
          labelKo: "Hub Home",
          href: "/",
          kind: "screen",
          audience: "all",
          note: "카탈로그 · 검색 · 컬렉션",
        },
        {
          id: "join",
          label: "Participate Map",
          labelKo: "참여하기 (지도)",
          href: "/join",
          kind: "screen",
          audience: "all",
          note: "Creator / Developer / Marketplace 입구",
        },
        {
          id: "capabilities",
          label: "Registry",
          labelKo: "Hub Registry",
          href: "/capabilities",
          kind: "screen",
          audience: "user",
        },
        {
          id: "actions",
          label: "Actions",
          labelKo: "Action",
          href: "/actions",
          kind: "screen",
          audience: "developer",
        },
      ],
    },
    {
      id: "creator-studio",
      label: "Creator Studio",
      labelKo: "Creator Studio",
      kind: "area",
      audience: "creator",
      children: [
        {
          id: "domain",
          label: "Domain Builder",
          labelKo: "Domain Builder",
          href: "/creator/domain",
          kind: "screen",
          audience: "creator",
          note: "Domain · Element · Action — Agent가 Capability 조립",
        },
        {
          id: "instruction",
          label: "Instruction Builder",
          labelKo: "Instruction Builder",
          href: "/creator/instruction",
          kind: "screen",
          audience: "creator",
        },
        {
          id: "instructions-list",
          label: "Instructions",
          labelKo: "Instruction 목록",
          href: "/instructions",
          kind: "screen",
          audience: "creator",
        },
      ],
    },
    {
      id: "developer-studio",
      label: "Developer Studio",
      labelKo: "Developer Studio",
      kind: "area",
      audience: "developer",
      children: [
        {
          id: "publish",
          label: "Capability & Publish",
          labelKo: "Capability & Publish",
          href: "/developer/publish",
          kind: "screen",
          audience: "developer",
        },
        {
          id: "action-new",
          label: "New Action",
          labelKo: "Action 등록",
          href: "/actions/new",
          kind: "screen",
          audience: "developer",
        },
      ],
    },
    {
      id: "agent",
      label: "Agent",
      labelKo: "Agent",
      kind: "area",
      audience: "user",
      children: [
        {
          id: "workspace",
          label: "Execution Workspace",
          labelKo: "Agent Workspace",
          href: "/workspace",
          kind: "screen",
          audience: "user",
          note: "실행 · 비교 · 근거 · 승인",
        },
        {
          id: "runs",
          label: "Run History",
          labelKo: "실행 기록",
          href: "/runs",
          kind: "screen",
          audience: "user",
        },
      ],
    },
    {
      id: "system",
      label: "System",
      labelKo: "시스템",
      kind: "area",
      audience: "internal",
      children: [
        {
          id: "design",
          label: "Design Hub",
          labelKo: "Design Hub",
          href: "/design",
          kind: "screen",
          audience: "internal",
          note: "IA · Flow · Wireframe · DS",
        },
        {
          id: "login",
          label: "Login",
          labelKo: "로그인",
          href: "/login",
          kind: "screen",
          audience: "all",
        },
      ],
    },
  ],
};
