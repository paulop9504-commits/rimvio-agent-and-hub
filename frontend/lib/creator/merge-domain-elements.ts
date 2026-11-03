import type { DomainElement, LiveBrowserElementHint } from "@rimvio/shared";
import { findSemanticPreset, suggestSemanticKey } from "@rimvio/shared";

export function hintToSuggestedElement(
  hint: LiveBrowserElementHint,
  pageUrl: string,
): DomainElement {
  const semantic = suggestSemanticKey({ nativeLabel: hint.label, role: hint.role });
  const preset = findSemanticPreset(semantic);
  return {
    id: hint.id,
    pageUrl,
    nativeLabel: hint.label,
    label: preset?.labelKo ?? hint.label,
    semantic,
    selectorHint: hint.selectorHint ?? hint.id,
    box: hint.box,
    interactions: preset ? [...preset.defaultInteractions] : ["click"],
    status: "ai_suggested",
  };
}

export function mergeElementHints(
  hints: LiveBrowserElementHint[],
  pageUrl: string,
  existing: DomainElement[],
): DomainElement[] {
  return hints.map((hint) => {
    const match =
      existing.find((e) => e.id === hint.id) ??
      existing.find(
        (e) =>
          e.pageUrl === pageUrl &&
          e.selectorHint &&
          hint.selectorHint &&
          e.selectorHint === hint.selectorHint,
      );
    if (match) {
      return {
        ...match,
        nativeLabel: hint.label,
        box: hint.box,
      };
    }
    return hintToSuggestedElement(hint, pageUrl);
  });
}

export function emptyDomainKnowledge(input: {
  id: string;
  siteUrl: string;
  title: string;
}): import("@rimvio/shared").DomainKnowledge {
  const now = new Date().toISOString();
  let siteHost = "unknown";
  try {
    siteHost = new URL(input.siteUrl).hostname;
  } catch {
    /* ignore */
  }
  return {
    id: input.id,
    ownerId: "creator-local",
    siteUrl: input.siteUrl,
    siteHost,
    title: input.title,
    status: "draft",
    pages: [],
    elements: [],
    siteActions: [],
    procedureBundles: [],
    knowledgeAtoms: [],
    version: "0.2.0",
    createdAt: now,
    updatedAt: now,
  };
}
