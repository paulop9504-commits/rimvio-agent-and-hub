# Shared contracts — Agent ↔ Capability ↔ Execution

Cross-team types live here. Import from `@rimvio/shared`.

| File | Owns |
|------|------|
| `capability.ts` | What Rimvio can do |
| `execution.ts` | A single action run inside a loop |
| `verification.ts` | Pass / fail / needs_human before Commit |
| `agent.ts` | Stage boundary (observe → … → commit) |
| `domain-knowledge.ts` | Website / Action Label knowledge (Creator) |
| `instruction.ts` | Instruction document + compile API |
| `capability-manifest.ts` | Agent discovery manifest |
| `release-package.ts` | Hub publish bundle |
| `hub-api.ts` | `{ ok, data }` / error wire |

Change these only when the interface between teams changes, and call it out in the PR.

**MVP UI:** see `frontend/INTEGRATION.md`.
