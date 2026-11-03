"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import type { DomainActionLabel, DomainKnowledge } from "@rimvio/shared";
import { isApiOk } from "@rimvio/shared";
import { analyzeDomain } from "@/lib/api/mvp-client";
import {
  loadDomainWorkspaceDraft,
  saveDomainWorkspaceDraft,
} from "@/lib/creator/domain-workspace-storage";
import { domainWorkspaceCopy as copy } from "@/lib/mvp/domain-workspace-copy";
import { IntegrationBanner } from "@/components/mvp/integration-banner";
import { mvpCopy } from "@/lib/mvp/copy-ko";

function normalizeUrlInput(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) {
    return "";
  }
  return /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
}

function hostLikelyBlocksIframe(url: string): boolean {
  try {
    const host = new URL(url).hostname.toLowerCase();
    return (
      host.includes("coupang") ||
      host.includes("amazon.") ||
      host.includes("google.") ||
      host.includes("facebook.") ||
      host.includes("instagram.")
    );
  } catch {
    return false;
  }
}

function pageLabels(domain: DomainKnowledge | null, pageUrl: string): DomainActionLabel[] {
  if (!domain?.pages?.length) {
    return [];
  }
  const match = domain.pages.find((p) => p.url === pageUrl) ?? domain.pages[0];
  return match?.actionLabels ?? [];
}

function patchDomainLabels(
  domain: DomainKnowledge,
  pageUrl: string,
  labels: DomainActionLabel[],
): DomainKnowledge {
  const now = new Date().toISOString();
  const idx = domain.pages.findIndex((p) => p.url === pageUrl);
  let pages: DomainKnowledge["pages"];
  if (idx >= 0) {
    pages = domain.pages.map((p, i) => (i === idx ? { ...p, actionLabels: labels } : p));
  } else if (domain.pages.length === 1) {
    pages = [{ ...domain.pages[0], url: pageUrl, actionLabels: labels }];
  } else {
    pages = [
      ...domain.pages,
      { url: pageUrl, title: domain.title, actionLabels: labels },
    ];
  }
  return { ...domain, pages, updatedAt: now };
}

type MobilePane = "preview" | "elements" | "inspector";

export function DomainWorkspaceClient({ stubMode }: { stubMode: boolean }) {
  const [url, setUrl] = useState<string>(copy.urlPlaceholder);
  const [previewUrl, setPreviewUrl] = useState("");
  const [domain, setDomain] = useState<DomainKnowledge | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [mobilePane, setMobilePane] = useState<MobilePane>("preview");
  const [savedFlash, setSavedFlash] = useState(false);

  useEffect(() => {
    const draft = loadDomainWorkspaceDraft();
    if (!draft) {
      return;
    }
    setUrl(draft.url || copy.urlPlaceholder);
    setPreviewUrl(draft.previewUrl || "");
    setDomain(draft.domain);
  }, []);

  const labels = useMemo(
    () => pageLabels(domain, previewUrl || normalizeUrlInput(url)),
    [domain, previewUrl, url],
  );

  const selected = labels.find((l) => l.id === selectedId) ?? null;

  const iframeBlocked = previewUrl ? hostLikelyBlocksIframe(previewUrl) : false;

  const persist = useCallback(
    (nextDomain: DomainKnowledge | null, nextPreview: string, nextUrl: string) => {
      saveDomainWorkspaceDraft({
        url: nextUrl,
        previewUrl: nextPreview,
        domain: nextDomain,
        updatedAt: new Date().toISOString(),
      });
    },
    [],
  );

  function openPreview() {
    const normalized = normalizeUrlInput(url);
    if (!normalized) {
      setError("URL을 입력하세요.");
      return;
    }
    setError(null);
    setPreviewUrl(normalized);
    setMobilePane("preview");
  }

  async function onAnalyze() {
    const normalized = normalizeUrlInput(url);
    if (!normalized) {
      setError("URL을 입력하세요.");
      return;
    }
    setLoading(true);
    setError(null);
    const res = await analyzeDomain({ url: normalized });
    setLoading(false);
    if (!isApiOk(res)) {
      setError(res.message);
      return;
    }
    const next = res.data.domain;
    setDomain(next);
    setPreviewUrl(normalized);
    if (next.pages[0]?.actionLabels[0]) {
      setSelectedId(next.pages[0].actionLabels[0].id);
    }
    persist(next, normalized, normalized);
    setMobilePane("elements");
  }

  function updateSelected(patch: Partial<DomainActionLabel>) {
    if (!domain || !selectedId) {
      return;
    }
    const page = previewUrl || normalizeUrlInput(url);
    const nextLabels = labels.map((l) => (l.id === selectedId ? { ...l, ...patch } : l));
    const nextDomain = patchDomainLabels(domain, page, nextLabels);
    setDomain(nextDomain);
  }

  function addLabel() {
    const page = previewUrl || normalizeUrlInput(url);
    const id = `manual-${Date.now()}`;
    const nextLabel: DomainActionLabel = {
      id,
      label: "새 요소",
      role: "unknown",
      pageUrl: page,
    };
    const base =
      domain ??
      ({
        id: `domain-draft-${Date.now()}`,
        ownerId: "workspace-local",
        siteUrl: page,
        siteHost: safeHost(page),
        title: safeHost(page),
        status: "draft",
        version: "0.1.0",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        pages: [{ url: page, title: safeHost(page), actionLabels: [] }],
        elements: [],
        siteActions: [],
        procedureBundles: [],
        knowledgeAtoms: [],
      } satisfies DomainKnowledge);
    const nextDomain = patchDomainLabels(base, page, [...labels, nextLabel]);
    setDomain(nextDomain);
    setSelectedId(id);
    setMobilePane("inspector");
  }

  function deleteSelected() {
    if (!domain || !selectedId) {
      return;
    }
    const page = previewUrl || normalizeUrlInput(url);
    const nextLabels = labels.filter((l) => l.id !== selectedId);
    setDomain(patchDomainLabels(domain, page, nextLabels));
    setSelectedId(nextLabels[0]?.id ?? null);
  }

  function onSaveDraft() {
    persist(domain, previewUrl, url);
    setSavedFlash(true);
    window.setTimeout(() => setSavedFlash(false), 2000);
  }

  const roleOptions = Object.values(copy.roles);

  return (
    <div className="flex min-h-[calc(100dvh-8rem)] flex-col">
      <IntegrationBanner
        stubActive={stubMode}
        backendSlot={stubMode ? mvpCopy.domain.backendSlot : "HTML fetch + Action Label 추출 (서버)"}
        aiSlot={mvpCopy.domain.aiSlot}
        lastError={error}
      />

      <header className="mb-4 flex flex-col gap-3 border-b border-white/10 pb-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h1 className="text-lg font-semibold text-zinc-100">{copy.toolbarTitle}</h1>
          <p className="mt-0.5 text-xs text-zinc-500">{copy.analyzeHint}</p>
        </div>
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <input
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                openPreview();
              }
            }}
            className="min-w-0 flex-1 rounded-xl border border-white/10 bg-black/40 px-3 py-2 text-sm text-zinc-100 sm:min-w-[280px] lg:min-w-[360px]"
            placeholder={copy.urlPlaceholder}
            spellCheck={false}
          />
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={openPreview}
              className="rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-sm text-zinc-200"
            >
              {copy.openPreview}
            </button>
            <button
              type="button"
              disabled={loading}
              onClick={() => void onAnalyze()}
              className="rounded-xl bg-violet-600 px-3 py-2 text-sm font-medium text-white disabled:opacity-50"
            >
              {loading ? "분석 중…" : copy.analyze}
            </button>
            {previewUrl ? (
              <a
                href={previewUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-xl border border-white/15 px-3 py-2 text-sm text-zinc-200"
              >
                {copy.openExternal}
              </a>
            ) : null}
            <button
              type="button"
              onClick={onSaveDraft}
              className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-sm text-emerald-100"
            >
              {savedFlash ? "저장됨" : copy.saveDraft}
            </button>
            <Link
              href={copy.nextHref}
              className="rounded-xl border border-violet-500/40 px-3 py-2 text-sm text-violet-200"
            >
              {copy.nextStep}
            </Link>
          </div>
        </div>
      </header>

      <div className="mb-2 flex gap-1 lg:hidden">
        {(
          [
            ["preview", copy.preview],
            ["elements", copy.elements],
            ["inspector", copy.inspector],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setMobilePane(id)}
            className={`flex-1 rounded-lg py-2 text-xs ${
              mobilePane === id ? "bg-white/15 text-white" : "bg-white/5 text-zinc-400"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="grid min-h-0 flex-1 grid-cols-1 gap-3 lg:grid-cols-12 lg:gap-4">
        <section
          className={`relative flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-black/30 lg:col-span-6 ${
            mobilePane !== "preview" ? "hidden lg:flex" : "flex"
          }`}
        >
          <div className="border-b border-white/10 px-3 py-2 text-xs font-medium text-zinc-400">
            {copy.preview}
            {previewUrl ? (
              <span className="ml-2 truncate font-mono text-zinc-500">{previewUrl}</span>
            ) : null}
          </div>
          <div className="relative min-h-[280px] flex-1 bg-zinc-950 lg:min-h-[420px]">
            {!previewUrl ? (
              <p className="p-6 text-sm text-zinc-500">URL 입력 후 「미리보기 열기」</p>
            ) : iframeBlocked ? (
              <div className="flex h-full flex-col items-center justify-center gap-4 p-6 text-center">
                <p className="max-w-md text-sm text-zinc-400">{copy.previewBlocked}</p>
                <a
                  href={previewUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-xl bg-violet-600 px-4 py-2 text-sm text-white"
                >
                  {copy.openExternal}
                </a>
              </div>
            ) : (
              <iframe
                title="domain-preview"
                src={previewUrl}
                className="h-full min-h-[280px] w-full border-0 lg:min-h-[420px]"
                sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
                referrerPolicy="no-referrer-when-downgrade"
              />
            )}
          </div>
        </section>

        <section
          className={`flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-black/30 lg:col-span-3 ${
            mobilePane !== "elements" ? "hidden lg:flex" : "flex"
          }`}
        >
          <div className="flex items-center justify-between border-b border-white/10 px-3 py-2">
            <span className="text-xs font-medium text-zinc-400">{copy.elements}</span>
            <button
              type="button"
              onClick={addLabel}
              className="text-xs text-violet-300 hover:text-violet-200"
            >
              + {copy.addElement}
            </button>
          </div>
          <ul className="max-h-[360px] flex-1 overflow-y-auto lg:max-h-none">
            {labels.length === 0 ? (
              <li className="p-4 text-xs text-zinc-500">분석 후 요소가 표시됩니다.</li>
            ) : (
              labels.map((l) => (
                <li key={l.id}>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedId(l.id);
                      setMobilePane("inspector");
                    }}
                    className={`flex w-full flex-col gap-0.5 border-b border-white/5 px-3 py-2.5 text-left text-sm ${
                      selectedId === l.id ? "bg-violet-500/15 text-zinc-100" : "text-zinc-300"
                    }`}
                  >
                    <span className="font-medium">{l.label}</span>
                    <span className="font-mono text-[10px] text-zinc-500">
                      {l.role}
                      {l.selectorHint ? ` · ${l.selectorHint}` : ""}
                    </span>
                  </button>
                </li>
              ))
            )}
          </ul>
          {domain ? (
            <div className="border-t border-white/10 p-3 text-[10px] text-zinc-500">
              {domain.title} · {domain.status} · v{domain.version}
            </div>
          ) : null}
        </section>

        <section
          className={`flex flex-col rounded-2xl border border-white/10 bg-black/30 lg:col-span-3 ${
            mobilePane !== "inspector" ? "hidden lg:flex" : "flex"
          }`}
        >
          <div className="border-b border-white/10 px-3 py-2 text-xs font-medium text-zinc-400">
            {copy.inspector}
          </div>
          {!selected ? (
            <p className="p-4 text-sm text-zinc-500">{copy.noSelection}</p>
          ) : (
            <div className="flex flex-col gap-3 p-4">
              <label className="flex flex-col gap-1 text-xs text-zinc-400">
                {copy.label}
                <input
                  value={selected.label}
                  onChange={(e) => updateSelected({ label: e.target.value })}
                  className="rounded-lg border border-white/10 bg-black/40 px-3 py-2 text-sm text-zinc-100"
                />
              </label>
              <label className="flex flex-col gap-1 text-xs text-zinc-400">
                {copy.role}
                <select
                  value={selected.role}
                  onChange={(e) =>
                    updateSelected({ role: e.target.value as DomainActionLabel["role"] })
                  }
                  className="rounded-lg border border-white/10 bg-black/40 px-3 py-2 text-sm text-zinc-100"
                >
                  {roleOptions.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
              </label>
              <label className="flex flex-col gap-1 text-xs text-zinc-400">
                {copy.selector}
                <input
                  value={selected.selectorHint ?? ""}
                  onChange={(e) => updateSelected({ selectorHint: e.target.value || undefined })}
                  className="rounded-lg border border-white/10 bg-black/40 px-3 py-2 font-mono text-sm text-zinc-100"
                  placeholder="input[name=q]"
                />
              </label>
              <button
                type="button"
                onClick={deleteSelected}
                className="mt-2 rounded-lg border border-red-500/30 py-2 text-sm text-red-300"
              >
                {copy.delete}
              </button>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

function safeHost(url: string): string {
  try {
    return new URL(url).hostname;
  } catch {
    return "unknown";
  }
}
