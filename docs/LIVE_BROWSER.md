# Live Browser Workspace

**Product name:** Live Browser Workspace  
**Technical stack:** Visual Browser Automation (Playwright) + Browser Runtime

## Four layers (do not collapse)

| Layer | Meaning |
|-------|---------|
| **Live Browser** | User sees the real site change in real time while working |
| **Browser Automation** | Click, type, scroll, navigate (Playwright) |
| **Browser Runtime** | Process that owns the browser (`@rimvio/browser-runtime`) |
| **Computer Use** | AI reads frames and drives pointer/keyboard (future) |

## Flow

```
URL → Browser Runtime (goto) → JPEG frame stream + element boxes
  → user / AI actions → recorded steps → Domain Knowledge draft → Instruction → Capability
```

HTML-only analyze (`POST /api/domains/analyze`) is **not** the Live Browser SSOT — optional DOM hint only.

## Wire

- Contract: `shared/live-browser.ts`
- Runtime service: `browser-runtime/` (port 8787)
- Hub UI: `/creator/domain` → `LiveBrowserWorkspaceClient`
- Frontend proxy: `BROWSER_RUNTIME_URL` → `/api/browser/*`

## Local dev

See `frontend/INTEGRATION.md`.
