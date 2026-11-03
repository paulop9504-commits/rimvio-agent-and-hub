import type { AnalyzeDomainResponse, DomainKnowledge } from "@rimvio/shared";
import {
  extractActionLabelsFromHtml,
  extractTitleFromHtml,
} from "@/lib/server/domains/html-action-labels";
import { normalizePublicHttpUrl } from "@/lib/server/domains/validate-url";

export async function analyzePublicUrl(urlRaw: string): Promise<AnalyzeDomainResponse> {
  const url = normalizePublicHttpUrl(urlRaw);
  if (!url) {
    throw new Error("invalid_or_private_url");
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 20_000);

  let html: string;
  try {
    const res = await fetch(url.toString(), {
      signal: controller.signal,
      headers: {
        "User-Agent":
          "RimvioDomainWorkspace/1.0 (+https://rimvio.com; Creator site analysis)",
        Accept: "text/html,application/xhtml+xml",
      },
      redirect: "follow",
    });
    if (!res.ok) {
      throw new Error(`fetch_failed_${res.status}`);
    }
    html = await res.text();
  } finally {
    clearTimeout(timeout);
  }

  const now = new Date().toISOString();
  const pageUrl = url.toString();
  const title = extractTitleFromHtml(html) || url.hostname;
  const actionLabels = extractActionLabelsFromHtml(html, pageUrl);

  const domain: DomainKnowledge = {
    id: `domain-${url.hostname.replace(/\W/g, "-")}`,
    ownerId: "workspace-local",
    siteUrl: `${url.protocol}//${url.host}/`,
    siteHost: url.hostname,
    title,
    status: "analyzed",
    version: "0.1.0",
    createdAt: now,
    updatedAt: now,
    pages: [
      {
        url: pageUrl,
        title,
        actionLabels,
      },
    ],
    elements: [],
    siteActions: [],
    procedureBundles: [],
    knowledgeAtoms: [],
  };

  return { domain };
}
