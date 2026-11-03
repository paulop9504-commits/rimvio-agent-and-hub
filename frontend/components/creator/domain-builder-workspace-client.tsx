"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type {
  AssembledCapabilityDraft,
  BrowserAutomationAction,
  DomainElement,
  DomainKnowledge,
  LiveBrowserSession,
} from "@rimvio/shared";
import { DOMAIN_SEMANTIC_PRESETS, assembleCapabilityFromDomain, isApiOk } from "@rimvio/shared";
import {
  computeTeachingProgress,
  generateTeachingQuestions,
  mergeProcedureBundles,
} from "@/lib/creator/domain-teaching";
import {
  createLiveBrowserSession,
  getLiveBrowserSession,
  postLiveBrowserAction,
} from "@/lib/api/live-browser-client";
import {
  emptyDomainKnowledge,
  hintToSuggestedElement,
  mergeElementHints,
} from "@/lib/creator/merge-domain-elements";
import { saveDomainWorkspaceDraft } from "@/lib/creator/domain-workspace-storage";
import { domainBuilderCopy as copy } from "@/lib/mvp/domain-builder-copy";

function normalizeUrlInput(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) {
    return "";
  }
  return /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
}

export function DomainBuilderWorkspaceClient() {
  const [url, setUrl] = useState("https://www.coupang.com");
  const [session, setSession] = useState<LiveBrowserSession | null>(null);
  const [domain, setDomain] = useState<DomainKnowledge | null>(null);
  const [selectedElementId, setSelectedElementId] = useState<string | null>(null);
  const [selectElementMode, setSelectElementMode] = useState(true);
  const [teachInput, setTeachInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [runtimeConnected, setRuntimeConnected] = useState<boolean | null>(null);
  const [capabilityDraft, setCapabilityDraft] = useState<AssembledCapabilityDraft | null>(null);
  const [showAgentPreview, setShowAgentPreview] = useState(false);
  const viewportRef = useRef<HTMLDivElement>(null);

  const pageUrl = session?.currentUrl ?? session?.latestFrame?.url ?? "";
  const hints = session?.latestFrame?.elements ?? [];

  const elements = useMemo(
    () => mergeElementHints(hints, pageUrl || normalizeUrlInput(url), domain?.elements ?? []),
    [domain?.elements, hints, pageUrl, url],
  );

  const selected = elements.find((e) => e.id === selectedElementId) ?? null;

  const procedureBundles = useMemo(() => {
    const base =
      domain ??
      emptyDomainKnowledge({ id: "tmp", siteUrl: normalizeUrlInput(url), title: "" });
    return mergeProcedureBundles({ ...base, elements }, elements);
  }, [domain, elements, url]);

  const teachingProgress = useMemo(
    () => computeTeachingProgress(elements, procedureBundles),
    [elements, procedureBundles],
  );

  const teachingQuestions = useMemo(
    () => generateTeachingQuestions(elements, procedureBundles, selectedElementId),
    [elements, procedureBundles, selectedElementId],
  );

  const selectedBundle = procedureBundles.find((b) => b.elementId === selectedElementId);

  const checkRuntime = useCallback(async () => {
    try {
      const res = await fetch("/api/browser/health", { cache: "no-store" });
      const body = (await res.json()) as { ok: boolean; data?: { connected: boolean } };
      setRuntimeConnected(Boolean(body.ok && body.data?.connected));
    } catch {
      setRuntimeConnected(false);
    }
  }, []);

  useEffect(() => {
    void checkRuntime();
    const id = window.setInterval(() => void checkRuntime(), 10_000);
    return () => window.clearInterval(id);
  }, [checkRuntime]);

  useEffect(() => {
    if (!session?.sessionId) {
      return;
    }
    const tick = async () => {
      const res = await getLiveBrowserSession(session.sessionId);
      if (isApiOk(res)) {
        setSession(res.data.session);
      }
    };
    void tick();
    const id = window.setInterval(() => void tick(), 1200);
    return () => window.clearInterval(id);
  }, [session?.sessionId]);

  async function runAction(action: BrowserAutomationAction) {
    if (!session?.sessionId) {
      return;
    }
    setLoading(true);
    setError(null);
    const res = await postLiveBrowserAction(session.sessionId, { action, record: false });
    setLoading(false);
    if (!isApiOk(res)) {
      setError(res.message);
      return;
    }
    setSession(res.data.session);
  }

  async function startOrNavigateUrl() {
    const normalized = normalizeUrlInput(url);
    if (!normalized) {
      setError("URL을 입력하세요.");
      return;
    }
    if (!runtimeConnected) {
      setError(copy.runtimeRequiredBody);
      return;
    }
    if (session?.sessionId) {
      await runAction({ type: "navigate", url: normalized });
      return;
    }
    setLoading(true);
    setError(null);
    const res = await createLiveBrowserSession({ url: normalized });
    setLoading(false);
    if (!isApiOk(res)) {
      setError(res.message);
      return;
    }
    setSession(res.data.session);
    setDomain(
      emptyDomainKnowledge({
        id: `domain-${res.data.session.sessionId.slice(0, 8)}`,
        siteUrl: normalized,
        title: res.data.session.latestFrame?.title ?? normalized,
      }),
    );
    setCapabilityDraft(null);
  }

  function patchDomainElements(next: DomainElement[]) {
    setDomain((prev) => {
      const base =
        prev ??
        emptyDomainKnowledge({
          id: `domain-${Date.now()}`,
          siteUrl: normalizeUrlInput(url),
          title: url,
        });
      return { ...base, elements: next, updatedAt: new Date().toISOString() };
    });
  }

  function updateSelected(patch: Partial<DomainElement>) {
    if (!selectedElementId) {
      return;
    }
    patchDomainElements(elements.map((e) => (e.id === selectedElementId ? { ...e, ...patch } : e)));
  }

  function registerElementFromHit(hit: DomainElement) {
    setSelectedElementId(hit.id);
    const exists = domain?.elements.some((e) => e.id === hit.id);
    if (!exists) {
      patchDomainElements([
        ...elements.filter((e) => e.id !== hit.id),
        { ...hit, status: "ai_suggested" },
      ]);
    }
  }

  function onViewportClick(e: React.MouseEvent<HTMLDivElement>) {
    const root = viewportRef.current;
    const frame = session?.latestFrame;
    if (!root || !frame?.screenshotJpegBase64) {
      return;
    }
    const rect = root.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;

    if (selectElementMode) {
      const hitHint = hints.find(
        (h) =>
          x >= h.box.x &&
          x <= h.box.x + h.box.w &&
          y >= h.box.y &&
          y <= h.box.y + h.box.h,
      );
      if (hitHint) {
        const hit = elements.find((el) => el.id === hitHint.id) ?? hintToSuggestedElement(hitHint, pageUrl);
        registerElementFromHit(hit);
      }
      return;
    }
    void runAction({ type: "click", x, y });
  }

  function applyTeachInput() {
    if (!selected || !teachInput.trim()) {
      return;
    }
    updateSelected({
      label: teachInput.trim().slice(0, 80),
      status: "confirmed",
    });
    setTeachInput("");
  }

  function saveDomain() {
    if (!domain) {
      return;
    }
    const bundles = mergeProcedureBundles(domain, elements);
    const next: DomainKnowledge = {
      ...domain,
      elements,
      procedureBundles: bundles,
      title: session?.latestFrame?.title ?? domain.title,
      siteUrl: domain.siteUrl || normalizeUrlInput(url),
    };
    saveDomainWorkspaceDraft({
      url,
      previewUrl: pageUrl,
      domain: next,
      updatedAt: new Date().toISOString(),
    });
    setDomain(next);
    setCapabilityDraft(assembleCapabilityFromDomain(next).draft);
    setShowAgentPreview(true);
  }

  const frame = session?.latestFrame;
  const sessionLive = Boolean(session && runtimeConnected && session.status !== "error");

  return (
    <div className="flex min-h-[calc(100dvh-3.5rem)] flex-col rounded-2xl border border-white/10 bg-[#0a0a0c] text-zinc-100">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
        <div className="flex items-center gap-3">
          <span className="text-sm font-semibold">{copy.productName}</span>
          <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 text-[10px] font-medium text-emerald-300">
            {copy.liveBrowser}
          </span>
        </div>
        <div className="text-[10px] text-zinc-500">
          {copy.progressLabel} {teachingProgress.percent}%
        </div>
      </div>

      {/* Browser toolbar */}
      <div className="flex flex-wrap items-center gap-2 border-b border-white/10 px-3 py-2">
        <div className="flex gap-1">
          <ToolbarBtn
            disabled={!sessionLive || loading}
            label="←"
            onClick={() => void runAction({ type: "back" })}
          />
          <ToolbarBtn
            disabled={!sessionLive || loading}
            label="→"
            onClick={() => void runAction({ type: "forward" })}
          />
          <ToolbarBtn
            disabled={!sessionLive || loading}
            label="↻"
            onClick={() => void runAction({ type: "reload" })}
          />
        </div>
        <input
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              void startOrNavigateUrl();
            }
          }}
          className="min-w-0 flex-1 rounded-lg border border-white/10 bg-black/50 px-3 py-1.5 text-sm"
          spellCheck={false}
        />
        <span
          className={`rounded-full px-2 py-0.5 text-[10px] ${
            sessionLive ? "bg-emerald-500/15 text-emerald-300" : "bg-red-500/15 text-red-300"
          }`}
        >
          {sessionLive ? copy.connected : runtimeConnected ? copy.loading : copy.disconnected}
        </span>
        <button
          type="button"
          disabled={loading || !runtimeConnected}
          onClick={() => {
            if (session) {
              setSession(null);
              setSelectedElementId(null);
            }
            void startOrNavigateUrl();
          }}
          className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-medium text-white disabled:opacity-40"
        >
          {session ? copy.newSession : "Enter"}
        </button>
      </div>

      <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
        {/* Live Browser */}
        <section className="flex min-h-0 flex-1 flex-col border-b border-white/10 lg:border-b-0 lg:border-r">
          <div className="flex items-center justify-between px-4 py-2 text-xs text-zinc-400">
            <span>{copy.website}</span>
            <span className={sessionLive ? "text-emerald-400" : "text-zinc-500"}>
              {sessionLive ? copy.connected : "—"}
            </span>
          </div>

          <div
            ref={viewportRef}
            role="presentation"
            onClick={onViewportClick}
            className={`relative mx-3 mb-2 min-h-[360px] flex-1 overflow-hidden rounded-xl border border-white/10 bg-zinc-950 ${
              selectElementMode ? "cursor-pointer" : "cursor-crosshair"
            }`}
          >
            {!runtimeConnected ? (
              <RuntimeRequiredPanel message={copy.runtimeRequiredBody} />
            ) : !frame?.screenshotJpegBase64 ? (
              <div className="flex h-full flex-col items-center justify-center gap-2 p-8 text-center text-sm text-zinc-500">
                <p>{copy.urlStartsSession}</p>
                <p className="text-xs text-zinc-600">{copy.noNewTab}</p>
              </div>
            ) : (
              <>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={`data:image/jpeg;base64,${frame.screenshotJpegBase64}`}
                  alt=""
                  className="h-full w-full object-contain"
                  draggable={false}
                />
                {elements
                  .filter((e) => e.status !== "rejected" && e.box)
                  .map((el) => (
                    <div
                      key={el.id}
                      className={`pointer-events-none absolute border-2 ${
                        el.id === selectedElementId
                          ? "border-emerald-400 bg-emerald-500/20"
                          : el.status === "confirmed"
                            ? "border-emerald-600/50 bg-emerald-500/10"
                            : "border-cyan-400/40 bg-cyan-500/5"
                      }`}
                      style={{
                        left: `${el.box!.x * 100}%`,
                        top: `${el.box!.y * 100}%`,
                        width: `${el.box!.w * 100}%`,
                        height: `${el.box!.h * 100}%`,
                      }}
                    />
                  ))}
              </>
            )}
          </div>

          <div className="flex items-center justify-between px-4 py-2 text-xs">
            <label className="flex cursor-pointer items-center gap-2">
              <input
                type="checkbox"
                checked={selectElementMode}
                onChange={(e) => setSelectElementMode(e.target.checked)}
              />
              <span>{copy.selectElement}</span>
            </label>
            <span className="text-zinc-500">{copy.browserScale}</span>
          </div>
          {error ? <p className="px-4 pb-2 text-xs text-red-400">{error}</p> : null}
        </section>

        {/* Knowledge Inspector */}
        <aside className="flex w-full flex-col lg:w-[380px] lg:shrink-0">
          <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
            <span className="text-sm font-medium">{copy.knowledge}</span>
            <span className="rounded bg-emerald-500/15 px-2 py-0.5 text-[10px] text-emerald-300">
              {copy.aiLearning}
            </span>
          </div>

          <div className="flex-1 overflow-y-auto px-4 py-3 text-sm">
            {!selected ? (
              <p className="text-xs text-zinc-500">
                Live Browser 화면에서 요소를 클릭하면 자동으로 등록됩니다.
              </p>
            ) : (
              <>
                <Field label={copy.selectedElement} value={selected.nativeLabel ?? selected.label} />
                <label className="mt-3 block text-xs text-zinc-400">
                  {copy.meaning}
                  <select
                    value={selected.semantic}
                    onChange={(e) => updateSelected({ semantic: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-white/10 bg-black/40 px-2 py-1.5"
                  >
                    {DOMAIN_SEMANTIC_PRESETS.map((p) => (
                      <option key={p.key} value={p.key}>
                        {p.labelKo}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="mt-2 block text-xs text-zinc-400">
                  Label
                  <input
                    value={selected.label}
                    onChange={(e) => updateSelected({ label: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-white/10 bg-black/40 px-2 py-1.5"
                  />
                </label>
                <label className="mt-2 block text-xs text-zinc-400">
                  Selector
                  <input
                    value={selected.selectorHint}
                    readOnly
                    className="mt-1 w-full rounded-lg border border-white/10 bg-black/30 px-2 py-1.5 font-mono text-[11px] text-zinc-400"
                  />
                </label>

                <p className="mt-4 text-xs font-medium text-zinc-300">{copy.structure}</p>
                <ul className="mt-1 space-y-1">
                  {copy.structureItems.map((item) => (
                    <li
                      key={item}
                      className="rounded-md border border-white/5 bg-white/[0.03] px-2 py-1 text-[11px] text-zinc-400"
                    >
                      {item}
                      {item === "Element" && selected.status === "confirmed" ? " · 확정" : ""}
                      {item === "Verification" && selected.validation?.expect
                        ? ` · ${selected.validation.expect}`
                        : ""}
                    </li>
                  ))}
                </ul>

                {selectedBundle ? (
                  <ul className="mt-3 space-y-1 text-[11px] text-zinc-500">
                    {selectedBundle.atoms.slice(0, 4).map((a) => (
                      <li key={a.id}>· {a.summary.slice(0, 60)}</li>
                    ))}
                  </ul>
                ) : null}

                {teachingQuestions.slice(0, 3).map((q) => (
                  <p
                    key={q.id}
                    className="mt-2 rounded-lg border border-amber-500/20 bg-amber-500/5 px-2 py-1.5 text-[11px] text-amber-100/90"
                  >
                    {q.promptKo}
                  </p>
                ))}
              </>
            )}
          </div>

          <div className="border-t border-white/10 p-3">
            <label className="text-xs text-zinc-400">{copy.teachAi}</label>
            <textarea
              value={teachInput}
              onChange={(e) => setTeachInput(e.target.value)}
              placeholder={copy.teachPlaceholder}
              rows={2}
              className="mt-1 w-full rounded-lg border border-white/10 bg-black/40 px-2 py-1.5 text-sm"
            />
            <div className="mt-2 flex gap-2">
              <button
                type="button"
                disabled={!selected || !teachInput.trim()}
                onClick={applyTeachInput}
                className="flex-1 rounded-lg bg-white/10 py-2 text-xs disabled:opacity-40"
              >
                기록
              </button>
              <button
                type="button"
                disabled={!domain}
                onClick={saveDomain}
                className="flex-1 rounded-lg bg-emerald-600 py-2 text-xs text-white disabled:opacity-40"
              >
                {copy.saveKnowledge}
              </button>
            </div>
            <button
              type="button"
              disabled={!sessionLive}
              onClick={() => selected && void runAction({ type: "click", x: 0.5, y: 0.5 })}
              className="mt-2 w-full rounded-lg border border-white/10 py-1.5 text-[11px] text-zinc-400 disabled:opacity-40"
            >
              {copy.runTest} (Runtime)
            </button>
            {showAgentPreview && capabilityDraft ? (
              <pre className="mt-2 max-h-32 overflow-auto rounded bg-black/40 p-2 text-[10px] text-zinc-500">
                {JSON.stringify(capabilityDraft, null, 2)}
              </pre>
            ) : null}
          </div>
        </aside>
      </div>

      <footer className="flex items-center justify-between border-t border-white/10 px-4 py-2 text-[11px] text-zinc-500">
        <span>{sessionLive ? copy.sessionActive : copy.runtimeRequiredTitle}</span>
        <span className="text-emerald-400/90">{sessionLive ? copy.liveSession : ""}</span>
      </footer>
    </div>
  );
}

function ToolbarBtn({
  label,
  onClick,
  disabled,
}: {
  label: string;
  onClick: () => void;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className="h-8 w-8 rounded-lg border border-white/10 bg-white/5 text-sm disabled:opacity-30"
    >
      {label}
    </button>
  );
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div className="text-[10px] text-zinc-500">{label}</div>
      <div className="mt-0.5 font-medium text-zinc-100">{value || "—"}</div>
    </div>
  );
}

function RuntimeRequiredPanel({ message }: { message: string }) {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-3 p-8 text-center">
      <p className="text-sm font-medium text-zinc-300">{copy.runtimeRequiredTitle}</p>
      <p className="max-w-md text-xs leading-relaxed text-zinc-500">{message}</p>
      <code className="rounded bg-black/50 px-2 py-1 text-[10px] text-emerald-400/90">
        npm run dev:browser-runtime · BROWSER_RUNTIME_URL=http://127.0.0.1:8787
      </code>
      <p className="text-[10px] text-zinc-600">{copy.noNewTab}</p>
    </div>
  );
}
