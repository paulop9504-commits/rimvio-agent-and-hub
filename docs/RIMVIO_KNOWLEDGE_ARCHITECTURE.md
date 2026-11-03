# Rimvio Knowledge Architecture

**Philosophy:** *Teach once. Understand deeply. Execute anywhere.*

Rimvio is not “paste a recipe.” It acquires how people actually work, structures that experience, and turns it into reusable execution—like a child learning to cook rice from a parent, not from a single paragraph.

## Role mapping (rice cooking ↔ Rimvio)

| Reality | Rimvio |
|---------|--------|
| Parent (teacher) | **Creator** |
| Experience & know-how | **Domain Knowledge** |
| How to explain the task | **Instruction** (procedure narrative) |
| Rice, water, pot state | **Concept** (Entity / Element / Context) |
| Rice cooker | **Runtime** (Browser, tools — **Developer**) |
| How to cook | **Capability** (assembled by **Rimvio Agent**) |
| “Is the rice done?” | **Verification** |
| Sharing the method | **Hub** |
| Child learning | **Main Agent** user |
| Actually cooking | **Agent execution** |

**Creator does not build the rice cooker.** Developer builds Runtime and adapters.

## Four layers (L1–L4)

| Layer | Question | Examples |
|-------|----------|----------|
| **L1 Domain** | Which world? | Coupang, YouTube, “cook rice”, accounting |
| **L2 Concept** | What exists in that world? | Product, price, search box, cart |
| **L3 Procedure** | How is work done (order + judgment)? | Goal, Action, Condition, Decision, Recovery |
| **L4 Capability** | What can run? | Search, compare, order, analyze |

Runtime executes; layers **store** teachable knowledge.

## Eight knowledge units (decomposition SSOT)

Every teachable skill is split into:

1. **Goal** — what “done” means  
2. **Entity** — objects involved  
3. **Precondition** — checks before start  
4. **Action** — what to do  
5. **Observation** — what to watch while doing  
6. **Decision rule** — conditional choices  
7. **Exception / recovery** — when wrong, what next  
8. **Verification** — how to confirm success  

Vague human language must become structured knowledge:

| Parent says | Rimvio acquires |
|-------------|-----------------|
| “Rinse enough” | wash action + completion observation |
| “Water to knuckle” | measurable rule + decision by rice type |
| “If undercooked…” | recovery procedure + verification |

**Code SSOT:** `shared/knowledge-architecture.ts` · `shared/knowledge-teaching.ts`

## Creator teaching flow (product)

| Step | Creator | Rimvio |
|------|---------|--------|
| 01 | Register what to teach | Domain title + URL / context |
| 02 | Teach naturally (speech, demo, Live Browser) | Observe + capture |
| 03 | — | Auto-decompose into 8 units |
| 04 | Review & fix | Creator confirms atoms |
| 05 | — | Simulation / test run |
| 06 | Publish | Versioned knowledge → Hub |

Rimvio **must ask** when knowledge is missing (“2 vs 4 servings?”, “brown rice same?”).

## Web domain example (Coupang)

| Cooking | Coupang |
|---------|---------|
| Rice | Product |
| Water | Price & conditions |
| Pot | Browser Runtime |
| Rinse | Search |
| Water level | Filters / sort |
| Cook button | Purchase CTAs |
| Done check | Order / result verification |
| Undercooked | Search / run errors → recovery |

An **Element alone is not enough.** For “search box”, acquire: location, input format, submit, UI change after search, empty results, verification.

## Ecosystem outputs

| Participant | Creates |
|-------------|---------|
| Creator | Domain Knowledge (L1–L3) |
| Developer | Runtime, adapters, tools |
| Rimvio Agent | Capability composition (L4) + execution |
| Hub | Distribution & trust |

## MVP scope (Hub)

| Feature | MVP |
|---------|-----|
| URL + Live Browser | Yes |
| Element detect + label | Yes |
| AI questions + unit decomposition | Basic (rules + stubs → models) |
| Procedure per element | Yes |
| Simple test run | Yes |
| Capability compose | Basic |
| Hub publish | Basic |
| Full autonomy | Later |

**Build order:** Browser Runtime → Visual Inspector → Domain storage → AI extraction → Procedure → Capability composer → Hub publish.

## Reuse principle

Knowledge atoms are **small** but **composable**: “product search” procedure on Coupang should combine with other malls’ Domain layers into new Capabilities.

**Canonical types:** `@rimvio/shared` — `DomainKnowledge`, `KnowledgeAtom`, `ElementProcedureBundle`, `CreatorTeachingQuestion`.
