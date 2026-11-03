/**
 * Rimvio Knowledge Architecture — L1–L4 layers + 8 decomposition units.
 * Teach once. Understand deeply. Execute anywhere.
 */

export type KnowledgeLayer = "domain" | "concept" | "procedure" | "capability";

/** Eight units every teachable skill is split into. */
export type KnowledgeUnitKind =
  | "goal"
  | "entity"
  | "precondition"
  | "action"
  | "observation"
  | "decision_rule"
  | "exception_recovery"
  | "verification";

export const KNOWLEDGE_UNIT_ORDER: readonly KnowledgeUnitKind[] = [
  "goal",
  "entity",
  "precondition",
  "action",
  "observation",
  "decision_rule",
  "exception_recovery",
  "verification",
] as const;

export type KnowledgeUnitLabelsKo = Record<KnowledgeUnitKind, string>;

export const KNOWLEDGE_UNIT_LABELS_KO: KnowledgeUnitLabelsKo = {
  goal: "목적 (Goal)",
  entity: "재료·대상 (Entity)",
  precondition: "사전 조건 (Precondition)",
  action: "행동 (Action)",
  observation: "관찰 (Observation)",
  decision_rule: "판단 기준 (Decision Rule)",
  exception_recovery: "예외·복구 (Exception)",
  verification: "검증 (Verification)",
};

export type KnowledgeAtomStatus = "empty" | "ai_draft" | "confirmed";

/** Smallest reusable knowledge piece. */
export type KnowledgeAtom = {
  id: string;
  kind: KnowledgeUnitKind;
  layer: KnowledgeLayer;
  summary: string;
  detail?: string;
  /** Human-vague phrases Rimvio must clarify */
  vagueTerms?: string[];
  status: KnowledgeAtomStatus;
};

/** L3 — procedure tied to one Element (e.g. search box). */
export type ElementProcedureBundle = {
  elementId: string;
  semantic: string;
  atoms: KnowledgeAtom[];
};

export type TeachingProgress = {
  defined: number;
  total: number;
  percent: number;
};

export type CreatorTeachingQuestion = {
  id: string;
  promptKo: string;
  relatesTo: KnowledgeUnitKind;
  elementId?: string;
  semantic?: string;
};

export type CreatorTeachingStepId =
  | "register"
  | "teach"
  | "decompose"
  | "review"
  | "simulate"
  | "publish";

export const CREATOR_TEACHING_STEPS: readonly {
  id: CreatorTeachingStepId;
  order: number;
  titleKo: string;
}[] = [
  { id: "register", order: 1, titleKo: "가르칠 대상 등록" },
  { id: "teach", order: 2, titleKo: "경험 전달" },
  { id: "decompose", order: 3, titleKo: "지식 자동 분해" },
  { id: "review", order: 4, titleKo: "검토·수정" },
  { id: "simulate", order: 5, titleKo: "실행 시뮬레이션" },
  { id: "publish", order: 6, titleKo: "확정·게시" },
] as const;
