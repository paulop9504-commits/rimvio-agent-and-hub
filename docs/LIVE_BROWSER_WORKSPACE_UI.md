# Live Browser Workspace UI (Creator)

Target layout (not iframe, not “open in new tab”):

- **Browser toolbar** — back / forward / reload, URL (Enter starts session), connection pill
- **Live Browser view** — JPEG stream from `@rimvio/browser-runtime` (Playwright Chromium); future: WebRTC/CDP
- **Select Element** — click viewport to register element; **탐색 모드** off → real clicks to Runtime
- **Knowledge Inspector** — selected element, semantic, structure, AI teach input
- **Footer** — Session Active / Live Session

## Explicitly removed from primary UX

- HTML fetch as main path
- iframe embed + external tab workaround
- Action Labels list as center of product
- Manual “add element” as default
- Instruction Builder as early exit
- API stub banner (replaced by Runtime connection status)

HTML analyze (`POST /api/domains/analyze`) remains optional backend only.
