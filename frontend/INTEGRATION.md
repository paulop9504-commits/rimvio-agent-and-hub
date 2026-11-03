# MVP frontend — backend / AI integration

프론트는 **5화면 + API contract**만 고정합니다. 구현은 같은 `@rimvio/shared` 타입과 `app/api/*` 라우트에 붙이세요.

## Demo mode

`frontend/.env.local`:

```env
MVP_STUB=1
NEXT_PUBLIC_MVP_STUB=1
```

→ API가 501 대신 `lib/server/mvp/demo-fixtures.ts` 데모 JSON 반환 (UI 팀 단독 개발).

## API map

| Route | Shared contract | Owner |
|-------|-----------------|--------|
| `POST /api/browser/sessions` | `CreateLiveBrowserSessionRequest` → session | **Browser Runtime** (Playwright) |
| `GET /api/browser/sessions/:id` | `LiveBrowserSession` + JPEG frame poll | Browser Runtime |
| `POST /api/browser/sessions/:id/actions` | `BrowserAutomationAction` | Browser Automation |
| `GET /api/browser/sessions/:id/recording` | `LiveBrowserRecording` | Capability recording |
| `GET /api/browser/health` | runtime connected | Frontend → `BROWSER_RUNTIME_URL` |
| `POST /api/domains/assemble-capability` | Domain → `AssembledCapabilityDraft` | Rimvio Agent (preview) |
| `POST /api/domains/analyze` | `AnalyzeDomainRequest` → `AnalyzeDomainResponse` | Optional DOM hints (legacy) |
| `POST /api/instructions/compile` | `CompileInstructionRequest` → `CompileInstructionResponse` | AI (NL→steps) + Backend persist |
| `GET /api/hub/discover?q=` | `DiscoverCapabilitiesResponse` | Backend (public index) |
| `POST /api/release-packages` | `PublishReleasePackageRequest` → `ReleasePackage` | Backend (Supabase) |
| `POST /api/agent/run` | `AgentRunRequest` → `AgentRunResult` | Backend (orchestrator + browser) |
| `GET /api/agent/runs/:runId` | `AgentRunResult` | Backend |

Replace stub: edit each `app/api/**/route.ts` — call real service instead of `mvpNotImplemented()` when `MVP_STUB` is off.

## Screens

| Path | Component |
|------|-----------|
| `/join` | `EcosystemMap` |
| `/creator/domain` | `DomainBuilderWorkspaceClient` |
| `/creator/instruction` | `InstructionStudioClient` |
| `/developer/publish` | `PublishStudioClient` |
| `/workspace` | `AgentWorkspaceClient` |

Client fetch helpers: `lib/api/mvp-client.ts`.

## Data model (do not merge)

- `DomainKnowledge` — `shared/domain-knowledge.ts`
- `InstructionDocument` — `shared/instruction.ts`
- `CapabilityManifest` — `shared/capability-manifest.ts`
- `ReleasePackage` — `shared/release-package.ts` (links the three + evidence)

## Suggested backend layout

```
backend/src/
  domains/     # analyze, CRUD
  instructions/
  hub/         # discover index
  releases/
  agent/       # run + poll → executions + evidence
```

Frontend stays on Vercel; **Live Browser** requires a long-lived **Browser Runtime**:

```bash
# monorepo root
npm install
npm run build -w @rimvio/shared
cd browser-runtime && npx playwright install chromium && cd ..
npm run dev -w @rimvio/browser-runtime   # http://127.0.0.1:8787
```

`frontend/.env.local`:

```env
BROWSER_RUNTIME_URL=http://127.0.0.1:8787
```

Product layers: **Live Browser** (UX) → **Browser Automation** (Playwright actions) → **Browser Runtime** (process) → **Computer Use** (AI vision + pointer, future).

Legacy `apps/local-agent` (main Rimvio repo) can attach to the same runtime slot. Agent runs still return `AgentRunResult` only on `/workspace`.
