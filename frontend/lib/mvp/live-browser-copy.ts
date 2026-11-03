export const liveBrowserCopy = {
  title: "Live Browser Workspace",
  lead:
    "실제 웹사이트를 Browser Runtime에서 열고, 화면이 바뀌는 것을 보면서 클릭·입력·기록합니다. HTML 파싱이 아니라 Visual Browser Automation입니다.",
  urlPlaceholder: "https://www.coupang.com",
  start: "Live Browser 시작",
  refresh: "화면 새로고침",
  runtimeConnected: "Browser Runtime 연결됨",
  runtimeMissing: "Browser Runtime 미연결",
  runtimeHelp:
    "로컬에서 `npm run dev -w @rimvio/browser-runtime` 실행 후 frontend `.env.local`에 BROWSER_RUNTIME_URL=http://127.0.0.1:8787 을 설정하세요. Rimvio PC Local Agent도 같은 Runtime 슬롯에 붙일 수 있습니다.",
  liveView: "실시간 화면",
  overlays: "화면 요소 (Vision)",
  recording: "Capability 기록",
  recordingEmpty: "클릭·입력·이동이 여기에 쌓입니다.",
  clickHint: "화면을 클릭하면 해당 위치로 Automation 클릭이 전송됩니다.",
  typeText: "입력할 텍스트",
  sendType: "입력 전송",
  scrollDown: "아래로 스크롤",
  exportCapability: "기록 → Domain Knowledge 초안",
  nextInstruction: "Instruction Builder →",
  nextHref: "/creator/instruction",
  layers: {
    liveBrowser: "Live Browser",
    automation: "Browser Automation",
    runtime: "Browser Runtime",
    computerUse: "Computer Use (AI vision + pointer)",
  },
} as const;
