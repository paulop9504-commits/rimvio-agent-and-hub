import type { DomainKnowledge } from "@rimvio/shared";

const KEY = "rimvio.creator.domain-workspace.v1";

export type DomainWorkspaceDraft = {
  url: string;
  previewUrl: string;
  domain: DomainKnowledge | null;
  updatedAt: string;
};

export function loadDomainWorkspaceDraft(): DomainWorkspaceDraft | null {
  if (typeof window === "undefined") {
    return null;
  }
  try {
    const raw = sessionStorage.getItem(KEY);
    if (!raw) {
      return null;
    }
    return JSON.parse(raw) as DomainWorkspaceDraft;
  } catch {
    return null;
  }
}

export function saveDomainWorkspaceDraft(draft: DomainWorkspaceDraft): void {
  sessionStorage.setItem(KEY, JSON.stringify({ ...draft, updatedAt: new Date().toISOString() }));
}
