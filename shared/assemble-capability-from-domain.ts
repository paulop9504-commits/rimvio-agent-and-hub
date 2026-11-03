import type {
  AssembledCapabilityDraft,
  AssembleCapabilityFromDomainResponse,
  DomainKnowledge,
  DomainSiteAction,
} from "./domain-knowledge.js";
import { findSemanticPreset } from "./domain-semantics.js";

function draftSiteActions(domain: DomainKnowledge): DomainSiteAction[] {
  const confirmed = domain.elements.filter((e) => e.status === "confirmed");
  const actions: DomainSiteAction[] = [];

  const search = confirmed.find((e) => e.semantic === "product_search");
  const submit = confirmed.find((e) => e.semantic === "search_execute");
  if (search && submit) {
    actions.push({
      id: "agent-search-flow",
      title: "상품 검색",
      semantic: "search_products",
      elementIds: [search.id, submit.id],
      interaction: "type",
      source: "agent_draft",
      validation: { kind: "url_contains", expect: "search" },
    });
  }

  for (const el of confirmed) {
    const preset = findSemanticPreset(el.semantic);
    if (!preset || el.semantic === "product_search" || el.semantic === "search_execute") {
      continue;
    }
    actions.push({
      id: `agent-${el.semantic}-${el.id}`,
      title: preset.labelKo,
      description: preset.descriptionKo,
      semantic: el.semantic,
      elementIds: [el.id],
      interaction: el.interactions[0] ?? "click",
      source: "agent_draft",
      validation: el.validation,
    });
  }

  return actions;
}

/** Rimvio Agent — compose executable Capability preview from Domain Knowledge. */
export function assembleCapabilityFromDomain(
  domain: DomainKnowledge,
): AssembleCapabilityFromDomainResponse {
  const siteActions =
    domain.siteActions.length > 0 ? domain.siteActions : draftSiteActions(domain);

  const steps = siteActions.map((a, i) => ({
    order: i + 1,
    title: a.title,
    elementSemantic: a.semantic,
    interaction: a.interaction,
    validation: a.validation,
  }));

  const draft: AssembledCapabilityDraft = {
    title: `${domain.title || domain.siteHost} — Agent Capability`,
    summary:
      "Creator가 가르친 Domain·Element·Action을 Rimvio Agent가 실행 가능한 Capability 초안으로 조립했습니다.",
    runtime: "browser",
    steps,
    assembledBy: "rimvio_agent",
    sourceDomainId: domain.id,
  };

  return { draft };
}
