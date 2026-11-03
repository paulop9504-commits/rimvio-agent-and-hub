/** Domain Knowledge — website structure SSOT (Creator). Separate from Capability. */

export type DomainKnowledgeId = string;

export type DomainKnowledgeStatus = "draft" | "analyzed" | "validated" | "published";

/** Identified interactable on a page — backend/vision fills selectors. */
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

export type DomainKnowledge = {
  id: DomainKnowledgeId;
  ownerId: string;
  siteUrl: string;
  siteHost: string;
  title: string;
  status: DomainKnowledgeStatus;
  pages: DomainPageSnapshot[];
  version: string;
  createdAt: string;
  updatedAt: string;
};

export type AnalyzeDomainRequest = {
  url: string;
  /** Optional crawl depth — backend default if omitted */
  maxPages?: number;
};

export type AnalyzeDomainResponse = {
  domain: DomainKnowledge;
  /** AI/backend analysis job id when async */
  jobId?: string;
};
