import type { DomainActionLabel } from "@rimvio/shared";

function decodeEntities(text: string): string {
  return text
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, " ")
    .trim();
}

function attr(tag: string, name: string): string | undefined {
  const re = new RegExp(`${name}\\s*=\\s*("([^"]*)"|'([^']*)'|([^\\s>]+))`, "i");
  const m = tag.match(re);
  if (!m) {
    return undefined;
  }
  return decodeEntities(m[2] ?? m[3] ?? m[4] ?? "");
}

function labelFromInputTag(tag: string): string {
  const placeholder = attr(tag, "placeholder");
  const name = attr(tag, "name");
  const aria = attr(tag, "aria-label");
  const type = attr(tag, "type") ?? "text";
  if (aria) {
    return aria;
  }
  if (placeholder) {
    return placeholder;
  }
  if (name) {
    return `${name} (${type})`;
  }
  return `input (${type})`;
}

function selectorHintFromTag(tag: string): string | undefined {
  const id = attr(tag, "id");
  if (id) {
    return `#${id}`;
  }
  const name = attr(tag, "name");
  if (name) {
    return `[name="${name}"]`;
  }
  return undefined;
}

export function extractTitleFromHtml(html: string): string {
  const m = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  return m ? decodeEntities(m[1]) : "";
}

export function extractActionLabelsFromHtml(html: string, pageUrl: string): DomainActionLabel[] {
  const labels: DomainActionLabel[] = [];
  let index = 0;

  const inputTags = html.match(/<input\b[^>]*>/gi) ?? [];
  for (const tag of inputTags) {
    const type = (attr(tag, "type") ?? "text").toLowerCase();
    if (type === "hidden") {
      continue;
    }
    const role = type === "search" || attr(tag, "name")?.includes("search") ? "search" : "input";
    labels.push({
      id: `el-${index++}`,
      label: labelFromInputTag(tag),
      role,
      selectorHint: selectorHintFromTag(tag),
      pageUrl,
    });
  }

  const buttonTags = html.match(/<button\b[^>]*>[\s\S]*?<\/button>/gi) ?? [];
  for (const tag of buttonTags) {
    const inner = tag.replace(/<button[^>]*>/i, "").replace(/<\/button>/i, "");
    const text = decodeEntities(inner.replace(/<[^>]+>/g, "").slice(0, 80));
    labels.push({
      id: `el-${index++}`,
      label: text || attr(tag, "aria-label") || "button",
      role: "button",
      selectorHint: selectorHintFromTag(tag),
      pageUrl,
    });
  }

  const anchors = html.match(/<a\b[^>]*>[\s\S]*?<\/a>/gi) ?? [];
  for (const tag of anchors.slice(0, 40)) {
    const inner = tag.replace(/<a[^>]*>/i, "").replace(/<\/a>/i, "");
    const text = decodeEntities(inner.replace(/<[^>]+>/g, "").slice(0, 60));
    if (!text || text.length < 2) {
      continue;
    }
    labels.push({
      id: `el-${index++}`,
      label: text,
      role: "link",
      selectorHint: selectorHintFromTag(tag),
      pageUrl,
    });
  }

  return labels.slice(0, 80);
}
