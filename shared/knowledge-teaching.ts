import type { DomainElement, DomainKnowledge } from "./domain-knowledge.js";
import type {
  CreatorTeachingQuestion,
  ElementProcedureBundle,
  KnowledgeAtom,
  KnowledgeUnitKind,
  TeachingProgress,
} from "./knowledge-architecture.js";
import { KNOWLEDGE_UNIT_ORDER } from "./knowledge-architecture.js";
import { findSemanticPreset } from "./domain-semantics.js";

function atomId(elementId: string, kind: KnowledgeUnitKind): string {
  return `${elementId}-${kind}`;
}

function emptyAtom(elementId: string, kind: KnowledgeUnitKind, layer: "concept" | "procedure"): KnowledgeAtom {
  return {
    id: atomId(elementId, kind),
    kind,
    layer,
    summary: "",
    status: "empty",
  };
}

/** Seed procedure checklist for an element from semantic (MVP rules → AI later). */
export function defaultProcedureBundleForElement(element: DomainElement): ElementProcedureBundle {
  const preset = findSemanticPreset(element.semantic);
  const label = element.label || preset?.labelKo || element.semantic;

  const drafts: Partial<Record<KnowledgeUnitKind, { summary: string; detail?: string; vague?: string[] }>> = {
    goal: {
      summary: `${label}을(를) 통해 사용자 의도를 달성`,
      detail: "Creator가 목적을 구체화하면 Agent가 Goal State에 반영",
    },
    entity: {
      summary: `대상: ${label}`,
      detail: element.selectorHint ? `Selector: ${element.selectorHint}` : undefined,
    },
    precondition: {
      summary: "페이지 로드 완료 · 해당 요소가 화면에 표시됨",
    },
    action: {
      summary:
        element.semantic === "product_search"
          ? "검색어 입력 후 검색 실행"
          : `${element.interactions.join(", ")} 로 조작`,
      vague: element.semantic === "product_search" ? ["적당히", "충분히"] : undefined,
    },
    observation: {
      summary: "조작 후 화면·URL·텍스트 변화 관찰",
    },
    decision_rule: {
      summary: "조건에 따라 분기 (Creator 보완 필요)",
      vague: ["경우에 따라", "쌀 종류마다"],
    },
    exception_recovery: {
      summary: "요소 없음·타임아웃·빈 결과 시 복구",
      detail: "설익은 추가 가열과 같이 — 실행 실패 시 재시도 또는 Creator 질문",
    },
    verification: {
      summary: "기대 화면/데이터가 나타났는지 확인",
      detail: element.validation?.expect
        ? `Validation: ${element.validation.kind} = ${element.validation.expect}`
        : undefined,
    },
  };

  const atoms: KnowledgeAtom[] = KNOWLEDGE_UNIT_ORDER.map((kind) => {
    const base = emptyAtom(element.id, kind, kind === "entity" ? "concept" : "procedure");
    const d = drafts[kind];
    if (!d) {
      return base;
    }
    return {
      ...base,
      summary: d.summary,
      detail: d.detail,
      vagueTerms: d.vague,
      status: d.vague?.length ? "ai_draft" : "ai_draft",
    };
  });

  return { elementId: element.id, semantic: element.semantic, atoms };
}

export function mergeProcedureBundles(
  domain: DomainKnowledge,
  elements: DomainElement[],
): ElementProcedureBundle[] {
  const existing = new Map(domain.procedureBundles.map((b) => [b.elementId, b]));
  return elements
    .filter((e) => e.status !== "rejected")
    .map((el) => {
      const prev = existing.get(el.id);
      if (prev && prev.atoms.some((a) => a.status === "confirmed")) {
        return prev;
      }
      return prev ?? defaultProcedureBundleForElement(el);
    });
}

export function computeTeachingProgress(
  elements: DomainElement[],
  bundles: ElementProcedureBundle[],
): TeachingProgress {
  const active = elements.filter((e) => e.status !== "rejected");
  const total = Math.max(active.length * KNOWLEDGE_UNIT_ORDER.length, 1);
  let defined = 0;
  for (const b of bundles) {
    for (const a of b.atoms) {
      if (a.status === "confirmed" || (a.summary.trim() && a.status === "ai_draft")) {
        defined += 1;
      }
    }
  }
  for (const el of active) {
    if (el.status === "confirmed" && el.label.trim()) {
      defined += 1;
    }
  }
  const capped = Math.min(defined, total);
  return {
    defined: capped,
    total: total + active.length,
    percent: Math.round((capped / (total + active.length)) * 100),
  };
}

const SEMANTIC_QUESTIONS: Record<string, CreatorTeachingQuestion[]> = {
  product_search: [
    {
      id: "q-search-portions",
      promptKo: "검색어 길이나 형식에 제한이 있나요? (브랜드+용량 등)",
      relatesTo: "precondition",
      semantic: "product_search",
    },
    {
      id: "q-search-empty",
      promptKo: "검색 결과가 없을 때 정상으로 보는 화면은 어떤가요?",
      relatesTo: "exception_recovery",
      semantic: "product_search",
    },
    {
      id: "q-search-verify",
      promptKo: "검색이 성공했다고 판단하는 기준은 무엇인가요?",
      relatesTo: "verification",
      semantic: "product_search",
    },
  ],
  price: [
    {
      id: "q-price-format",
      promptKo: "가격에 배송비·할인·멤버십 가격이 포함되나요?",
      relatesTo: "decision_rule",
      semantic: "price",
    },
  ],
  shipping: [
    {
      id: "q-ship-rocket",
      promptKo: "로켓배송과 일반 배송을 구분하는 기준은 무엇인가요?",
      relatesTo: "observation",
      semantic: "shipping",
    },
  ],
};

export function generateTeachingQuestions(
  elements: DomainElement[],
  bundles: ElementProcedureBundle[],
  selectedElementId?: string | null,
): CreatorTeachingQuestion[] {
  const out: CreatorTeachingQuestion[] = [];
  const pool = selectedElementId
    ? elements.filter((e) => e.id === selectedElementId)
    : elements.filter((e) => e.status === "ai_suggested" || e.status === "confirmed");

  for (const el of pool) {
    const semanticQs = SEMANTIC_QUESTIONS[el.semantic] ?? [];
    for (const q of semanticQs) {
      out.push({ ...q, elementId: el.id });
    }
    if (!el.validation?.expect) {
      out.push({
        id: `q-val-${el.id}`,
        promptKo: `「${el.label}」이(가) 정상 동작했는지 어떻게 확인하나요?`,
        relatesTo: "verification",
        elementId: el.id,
      });
    }
  }

  for (const b of bundles) {
    for (const a of b.atoms) {
      if (a.vagueTerms?.length) {
        out.push({
          id: `q-vague-${a.id}`,
          promptKo: `「${a.summary}」에서 '${a.vagueTerms.join(", ")}'은 구체적으로 어떤 기준인가요?`,
          relatesTo: a.kind,
          elementId: b.elementId,
        });
      }
    }
  }

  const seen = new Set<string>();
  return out.filter((q) => {
    if (seen.has(q.id)) {
      return false;
    }
    seen.add(q.id);
    return true;
  }).slice(0, 8);
}
