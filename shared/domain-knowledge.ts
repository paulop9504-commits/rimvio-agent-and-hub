import type { ElementProcedureBundle, KnowledgeAtom } from "./knowledge-architecture.js";

/** Domain Knowledge — Creator teaches the site; Agent assembles Capability. */

export type DomainKnowledgeId = string;

export type DomainKnowledgeStatus = "draft" | "analyzed" | "validated" | "published";

/** @deprecated Legacy page snapshot labels — prefer `elements[]`. */
export type DomainActionLabel = {
  id: string;
  label: string;
  role: "search" | "button" | "link" | "input" | "list" | "unknown";
  selectorHint?: string;
  pageUrl?: string;
};

export type DomainPageSnapshot = {
  url: string;
  title: string;
  actionLabels: DomainActionLabel[];
};

export type DomainElementInteraction = "click" | "type" | "select" | "read" | "scroll";

export type DomainElementValidationKind =
  | "url_contains"
  | "text_present"
  | "element_visible"
  | "custom";

export type DomainElementValidation = {
  kind: DomainElementValidationKind;
  expect?: string;
  selectorHint?: string;
};

export type DomainElementStatus = "ai_suggested" | "confirmed" | "rejected";

/** Layer: Element — a teachable part of the site UI. */
export type DomainElement = {
  id: string;
  pageUrl: string;
  /** Raw text from vision/DOM */
  nativeLabel?: string;
  /** Human-facing name (Creator) */
  label: string;
  /** Meaning key — see `domain-semantics.ts` presets */
  semantic: string;
  selectorHint: string;
  box?: { x: number; y: number; w: number; h: number };
  interactions: DomainElementInteraction[];
  validation?: DomainElementValidation;
  status: DomainElementStatus;
};

/** Layer: Action — what users can do on the site via elements. */
export type DomainSiteAction = {
  id: string;
  title: string;
  description?: string;
  semantic: string;
  elementIds: string[];
  interaction: DomainElementInteraction;
  validation?: DomainElementValidation;
  /** Agent-generated vs Creator-confirmed */
  source: "agent_draft" | "creator";
};

/** Layer: Domain — site environment (this document). */
export type DomainKnowledge = {
  id: DomainKnowledgeId;
  ownerId: string;
  siteUrl: string;
  siteHost: string;
  title: string;
  /** L1 — what “done” means in this world (e.g. 맛있는 흰쌀밥 / 쿠팡에서 상품 찾기) */
  teachingGoal?: string;
  status: DomainKnowledgeStatus;
  /** Legacy snapshots — optional */
  pages: DomainPageSnapshot[];
  /** SSOT: taught elements */
  elements: DomainElement[];
  /** SSOT: site-level actions (Agent may draft) */
  siteActions: DomainSiteAction[];
  /** L3 — eight-unit bundles per Element */
  procedureBundles: ElementProcedureBundle[];
  /** L2/L3 — domain-level atoms (optional) */
  knowledgeAtoms: KnowledgeAtom[];
  version: string;
  createdAt: string;
  updatedAt: string;
};

export type AnalyzeDomainRequest = {
  url: string;
  maxPages?: number;
};

export type AnalyzeDomainResponse = {
  domain: DomainKnowledge;
  jobId?: string;
};

export type AssembleCapabilityFromDomainRequest = {
  domainId: DomainKnowledgeId;
  domain: DomainKnowledge;
};

export type AssembledCapabilityStep = {
  order: number;
  title: string;
  elementSemantic: string;
  interaction: DomainElementInteraction;
  validation?: DomainElementValidation;
};

/** Preview only — Rimvio Agent assembles; Creator does not author Capability directly. */
export type AssembledCapabilityDraft = {
  title: string;
  summary: string;
  runtime: "browser";
  steps: AssembledCapabilityStep[];
  assembledBy: "rimvio_agent";
  sourceDomainId: DomainKnowledgeId;
};

export type AssembleCapabilityFromDomainResponse = {
  draft: AssembledCapabilityDraft;
};

