/** Prototype — live route map & implementation status. */

export type PrototypeStatus = "live" | "stub" | "planned";

export type PrototypeEntry = {
  route: string;
  labelKo: string;
  status: PrototypeStatus;
  mvpCore: boolean;
  notesKo?: string;
};

export const hubPrototypeMap: PrototypeEntry[] = [
  { route: "/", labelKo: "Hub Home", status: "live", mvpCore: true },
  { route: "/join", labelKo: "참여 지도", status: "live", mvpCore: true },
  { route: "/creator/domain", labelKo: "Domain Builder", status: "stub", mvpCore: true, notesKo: "Live Browser · Element 가르치기" },
  { route: "/creator/instruction", labelKo: "Instruction Builder", status: "stub", mvpCore: true, notesKo: "compile API" },
  { route: "/developer/publish", labelKo: "Publish", status: "stub", mvpCore: true },
  { route: "/workspace", labelKo: "Agent Workspace", status: "stub", mvpCore: true, notesKo: "MVP_STUB=1 데모" },
  { route: "/capabilities", labelKo: "Registry", status: "live", mvpCore: false },
  { route: "/actions/new", labelKo: "Action 등록", status: "live", mvpCore: true },
  { route: "/runs", labelKo: "실행 기록", status: "live", mvpCore: true, notesKo: "데이터는 backend" },
  { route: "/design", labelKo: "Design Hub", status: "live", mvpCore: false },
];
