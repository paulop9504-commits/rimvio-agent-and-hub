# Domain Builder (Creator)

> **Creator ≠ Capability Builder.** Creator teaches the site; **Rimvio Agent** assembles Capability.

**Full architecture:** `docs/RIMVIO_KNOWLEDGE_ARCHITECTURE.md` · *Teach once. Understand deeply. Execute anywhere.*

## Three layers

| Layer | Creator owns | Example (쿠팡) |
|-------|----------------|----------------|
| **Domain** | Site context | coupang.com |
| **Element** | UI pieces + meaning | 검색창 → `product_search` |
| **Action** | What the site allows | 검색 실행, 장바구니 담기 |

Each **Element** stores:

- **Label** — human name  
- **Semantic** — meaning key (`domain-semantics.ts`)  
- **Selector** — automation anchor  
- **Interactions** — click, type, read, …  
- **Validation** — did the step succeed?

## Ecosystem

```
Creator → Domain Knowledge → Rimvio Agent → Capability → Hub → Main Agent
```

- **Live Browser** (`/creator/domain`) — real browser frames, teach mode  
- **`assembleCapabilityFromDomain()`** — Agent preview (not edited by Creator)  
- **Developer / Hub** — publish validated bundles  

## Contracts

- `shared/domain-knowledge.ts` — `DomainElement`, `DomainSiteAction`  
- `shared/domain-semantics.ts` — preset meanings  
- `shared/assemble-capability-from-domain.ts` — Agent assembly  
- `POST /api/domains/assemble-capability` — preview API  

Instruction Builder remains for **how** to combine actions in a task; Capability registration stays on **Developer** path.
