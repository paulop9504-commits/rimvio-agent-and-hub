"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type {
  AssembledCapabilityDraft,
  DomainElement,
  DomainElementInteraction,
  DomainKnowledge,
  DomainSiteAction,
  LiveBrowserSession,
} from "@rimvio/shared";
import { DOMAIN_SEMANTIC_PRESETS, assembleCapabilityFromDomain, isApiOk } from "@rimvio/shared";
import type { KnowledgeAtom, KnowledgeUnitKind } from "@rimvio/shared";
import {
  CREATOR_TEACHING_STEPS,
  KNOWLEDGE_UNIT_LABELS_KO,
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
  mergeElementHints,
} from "@/lib/creator/merge-domain-elements";
import { saveDomainWorkspaceDraft } from "@/lib/creator/domain-workspace-storage";
import { domainBuilderCopy as copy } from "@/lib/mvp/domain-builder-copy";
import { IntegrationBanner } from "@/components/mvp/integration-banner";

type SideTab = "element" | "procedure" | "questions" | "action" | "agent";
type WorkspaceMode = "teach" | "browse";

function normalizeUrlInput(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) {
    return "";
  }
  return /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
}

const INTERACTIONS: DomainElementInteraction[] = ["click", "type", "select", "read", "scroll"];

export function DomainBuilderWorkspaceClient() {
  const [url, setUrl] = useState<string>("https://www.coupang.com");
  const [session, setSession] = useState<LiveBrowserSession | null>(null);
  const [domain, setDomain] = useState<DomainKnowledge | null>(null);
  const [selectedElementId, setSelectedElementId] = useState<string | null>(null);
  const [sideTab, setSideTab] = useState<SideTab>("element");
  const [mode, setMode] = useState<WorkspaceMode>("teach");
  const [typeText, setTypeText] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [runtimeConnected, setRuntimeConnected] = useState<boolean | null>(null);
  const [capabilityDraft, setCapabilityDraft] = useState<AssembledCapabilityDraft | null>(null);
  const viewportRef = useRef<HTMLDivElement>(null);

  const pageUrl = session?.currentUrl ?? session?.latestFrame?.url ?? normalizeUrlInput(url);
  const hints = session?.latestFrame?.elements ?? [];

  const elements = useMemo(
    () => mergeElementHints(hints, pageUrl, domain?.elements ?? []),
    [domain?.elements, hints, pageUrl],
  );

  const selected = elements.find((e) => e.id === selectedElementId) ?? null;

  const agentActions = useMemo(() => {
    if (!domain) {
      return [] as DomainSiteAction[];
    }
    const d: DomainKnowledge = {
      ...domain,
      elements,
      siteActions: domain.siteActions,
    };
    return assembleCapabilityFromDomain(d).draft.steps.map((s, i) => ({
      id: `preview-${i}`,
      title: s.title,
      semantic: s.elementSemantic,
      elementIds: [],
      interaction: s.interaction,
      source: "agent_draft" as const,
      validation: s.validation,
    }));
  }, [domain, elements]);

  const procedureBundles = useMemo(() => {
    const base =
      domain ??
      emptyDomainKnowledge({
        id: "tmp",
        siteUrl: normalizeUrlInput(url),
        title: "",
      });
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

  const activeTeachingStep = useMemo(() => {
    if (!domain?.teachingGoal?.trim()) {
      return CREATOR_TEACHING_STEPS[0]!;
    }
    if (!session) {
      return CREATOR_TEACHING_STEPS[1]!;
    }
    if (teachingProgress.percent < 35) {
      return CREATOR_TEACHING_STEPS[2]!;
    }
    if (teachingProgress.percent < 70) {
      return CREATOR_TEACHING_STEPS[3]!;
    }
    if (!capabilityDraft) {
      return CREATOR_TEACHING_STEPS[4]!;
    }
    return CREATOR_TEACHING_STEPS[5]!;
  }, [capabilityDraft, domain?.teachingGoal, session, teachingProgress.percent]);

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
    const id = window.setInterval(() => void checkRuntime(), 12_000);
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
    const id = window.setInterval(() => void tick(), 2000);
    return () => window.clearInterval(id);
  }, [session?.sessionId]);

  useEffect(() => {
    if (!domain && pageUrl && hints.length) {
      const siteUrl = normalizeUrlInput(url);
      setDomain(
        emptyDomainKnowledge({
          id: `domain-${Date.now()}`,
          siteUrl,
          title: session?.latestFrame?.title ?? siteUrl,
        }),
      );
    }
  }, [domain, hints.length, pageUrl, session?.latestFrame?.title, url]);

  function patchDomainElements(next: DomainElement[]) {
    setDomain((prev) => {
      const base =
        prev ??
        emptyDomainKnowledge({
          id: `domain-${Date.now()}`,
          siteUrl: normalizeUrlInput(url),
          title: session?.latestFrame?.title ?? url,
        });
      return {
        ...base,
        elements: next,
        updatedAt: new Date().toISOString(),
      };
    });
  }

  function updateSelected(patch: Partial<DomainElement>) {
    if (!selectedElementId) {
      return;
    }
    patchDomainElements(elements.map((e) => (e.id === selectedElementId ? { ...e, ...patch } : e)));
  }

  function confirmSelected() {
    updateSelected({ status: "confirmed" });
  }

  function rejectSelected() {
    updateSelected({ status: "rejected" });
  }

  async function onStart() {
    const normalized = normalizeUrlInput(url);
    if (!normalized) {
      setError("URL을 입력하세요.");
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

  async function sendClick(normX: number, normY: number) {
    if (!session?.sessionId) {
      return;
    }
    setLoading(true);
    const res = await postLiveBrowserAction(session.sessionId, {
      action: { type: "click", x: normX, y: normY },
      record: false,
    });
    setLoading(false);
    if (!isApiOk(res)) {
      setError(res.message);
      return;
    }
    setSession(res.data.session);
  }

  function onViewportClick(e: React.MouseEvent<HTMLDivElement>) {
    const el = viewportRef.current;
    if (!el || !session?.latestFrame?.screenshotJpegBase64) {
      return;
    }
    const rect = el.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;

    if (mode === "teach") {
      const hit = elements.find(
        (item) =>
          item.box &&
          x >= item.box.x &&
          x <= item.box.x + item.box.w &&
          y >= item.box.y &&
          y <= item.box.y + item.box.h,
      );
      if (hit) {
        setSelectedElementId(hit.id);
        setSideTab("element");
      }
      return;
    }
    void sendClick(x, y);
  }

  function setTeachingGoal(goal: string) {
    setDomain((prev) => {
      const base =
        prev ??
        emptyDomainKnowledge({
          id: `domain-${Date.now()}`,
          siteUrl: normalizeUrlInput(url),
          title: goal.slice(0, 40) || url,
        });
      return { ...base, teachingGoal: goal, updatedAt: new Date().toISOString() };
    });
  }

  function patchProcedureAtom(elementId: string, atomId: string, patch: Partial<KnowledgeAtom>) {
    setDomain((prev) => {
      if (!prev) {
        return prev;
      }
      const bundles = mergeProcedureBundles(prev, elements).map((b) =>
        b.elementId !== elementId
          ? b
          : {
              ...b,
              atoms: b.atoms.map((a) => (a.id === atomId ? { ...a, ...patch } : a)),
            },
      );
      return { ...prev, elements, procedureBundles: bundles, updatedAt: new Date().toISOString() };
    });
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
      siteActions: agentActions,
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
    const assembled = assembleCapabilityFromDomain(next);
    setCapabilityDraft(assembled.draft);
    setSideTab("agent");
  }

  const frame = session?.latestFrame;
  const visibleElements = elements.filter((e) => e.status !== "rejected");

  return (
    <div className="flex min-h-[calc(100dvh-8rem)] flex-col">
      <IntegrationBanner
        stubActive={runtimeConnected === false}
        backendSlot="Browser Runtime + Domain Knowledge v0.2"
        aiSlot="화면 요소 인식 (Vision) → Semantic 제안"
        lastError={error}
      />

      <header className="mb-4 space-y-3 border-b border-white/10 pb-4">
        <div>
          <p className="text-[11px] font-medium tracking-wide text-violet-300/90">
            {copy.philosophy} · {copy.philosophyKo}
          </p>
          <h1 className="mt-1 text-lg font-semibold text-zinc-100">{copy.title}</h1>
          <p className="mt-1 max-w-3xl text-sm text-zinc-400">{copy.lead}</p>
          <p className="mt-2 text-[11px] text-zinc-500">{copy.ecosystem}</p>
          <div className="mt-3 flex flex-wrap gap-1">
            {CREATOR_TEACHING_STEPS.map((s) => (
              <span
                key={s.id}
                className={`rounded-md px-2 py-0.5 text-[10px] ${
                  s.id === activeTeachingStep.id
                    ? "bg-violet-600/40 text-violet-100"
                    : "bg-white/5 text-zinc-500"
                }`}
              >
                {s.order}. {s.titleKo}
              </span>
            ))}
          </div>
          <div className="mt-3 max-w-md">
            <div className="mb-1 flex justify-between text-[10px] text-zinc-500">
              <span>
                {copy.progressLabel} {teachingProgress.defined} / {teachingProgress.total}
              </span>
              <span>{teachingProgress.percent}%</span>
            </div>
            <div className="h-1.5 overflow-hidden rounded-full bg-white/10">
              <div
                className="h-full bg-emerald-500/80 transition-all"
                style={{ width: `${teachingProgress.percent}%` }}
              />
            </div>
          </div>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {[copy.layers.domain, copy.layers.element, copy.layers.action].map((label) => (
              <span
                key={label}
                className="rounded-full border border-violet-500/20 bg-violet-500/10 px-2 py-0.5 text-[10px] text-violet-200/90"
              >
                {label}
              </span>
            ))}
          </div>
        </div>

        {!runtimeConnected ? (
          <p className="rounded-xl border border-amber-500/20 bg-amber-500/5 px-3 py-2 text-xs text-amber-100/80">
            {copy.runtimeHelp}
          </p>
        ) : null}

        <label className="block text-xs text-zinc-400">
          {copy.teachingGoal}
          <input
            value={domain?.teachingGoal ?? ""}
            onChange={(e) => setTeachingGoal(e.target.value)}
            className="mt-1 w-full rounded-xl border border-white/10 bg-black/40 px-3 py-2 text-sm"
            placeholder={copy.teachingGoalPlaceholder}
          />
        </label>

        <div className="flex flex-col gap-2 lg:flex-row lg:items-center">
          <input
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            className="min-w-0 flex-1 rounded-xl border border-white/10 bg-black/40 px-3 py-2 text-sm"
            placeholder={copy.urlPlaceholder}
          />
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              disabled={loading || !runtimeConnected}
              onClick={() => void onStart()}
              className="rounded-xl bg-violet-600 px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
            >
              {loading ? "연결 중…" : copy.start}
            </button>
            <button
              type="button"
              onClick={() => setMode(mode === "teach" ? "browse" : "teach")}
              className={`rounded-xl border px-3 py-2 text-sm ${
                mode === "teach"
                  ? "border-emerald-500/40 text-emerald-100"
                  : "border-white/15 text-zinc-300"
              }`}
            >
              {mode === "teach" ? copy.modeTeach : copy.modeBrowse}
            </button>
            <button
              type="button"
              disabled={!domain}
              onClick={saveDomain}
              className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-sm text-emerald-100 disabled:opacity-40"
            >
              {copy.saveDomain}
            </button>
          </div>
        </div>
        <p className="text-xs text-zinc-500">{mode === "teach" ? copy.teachHint : copy.browseHint}</p>
      </header>

      <div className="grid flex-1 grid-cols-1 gap-3 lg:grid-cols-12">
        <section className="relative flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-black/30 lg:col-span-7">
          <div className="border-b border-white/10 px-3 py-2 text-xs text-zinc-400">
            {copy.liveView}
          </div>
          <div
            ref={viewportRef}
            role="presentation"
            onClick={onViewportClick}
            className={`relative min-h-[320px] flex-1 bg-zinc-950 lg:min-h-[480px] ${
              mode === "teach" ? "cursor-pointer" : "cursor-crosshair"
            }`}
          >
            {!frame?.screenshotJpegBase64 ? (
              <p className="p-6 text-sm text-zinc-500">{copy.teachHint}</p>
            ) : (
              <>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={`data:image/jpeg;base64,${frame.screenshotJpegBase64}`}
                  alt=""
                  className="h-full w-full object-contain"
                  draggable={false}
                />
                {visibleElements.map((el) =>
                  el.box ? (
                    <div
                      key={el.id}
                      className={`pointer-events-none absolute border-2 ${
                        el.status === "confirmed"
                          ? "border-emerald-400/80 bg-emerald-500/15"
                          : el.id === selectedElementId
                            ? "border-violet-400 bg-violet-500/20"
                            : "border-cyan-400/50 bg-cyan-500/10"
                      }`}
                      style={{
                        left: `${el.box.x * 100}%`,
                        top: `${el.box.y * 100}%`,
                        width: `${el.box.w * 100}%`,
                        height: `${el.box.h * 100}%`,
                      }}
                    />
                  ) : null,
                )}
              </>
            )}
          </div>
          {mode === "browse" ? (
            <div className="flex gap-2 border-t border-white/10 p-2">
              <input
                value={typeText}
                onChange={(e) => setTypeText(e.target.value)}
                className="min-w-0 flex-1 rounded-lg border border-white/10 bg-black/40 px-2 py-1.5 text-sm"
                placeholder="입력 테스트"
              />
              <button
                type="button"
                disabled={!session || !typeText.trim()}
                onClick={() =>
                  session &&
                  void postLiveBrowserAction(session.sessionId, {
                    action: { type: "type", text: typeText, submit: true },
                    record: false,
                  })
                }
                className="rounded-lg bg-white/10 px-3 py-1.5 text-sm"
              >
                입력
              </button>
            </div>
          ) : null}
        </section>

        <section className="flex flex-col rounded-2xl border border-white/10 bg-black/30 lg:col-span-5">
          <div className="flex border-b border-white/10 text-xs">
            {(
              [
                ["element", copy.elements],
                ["procedure", copy.procedureUnits],
                ["questions", copy.askCreator],
                ["action", copy.actions],
                ["agent", copy.agentPreview],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setSideTab(id)}
                className={`flex-1 py-2 ${sideTab === id ? "bg-white/10 text-white" : "text-zinc-500"}`}
              >
                {label}
              </button>
            ))}
          </div>

          {sideTab === "element" ? (
            <div className="flex min-h-[400px] flex-col lg:flex-row">
              <ul className="max-h-48 flex-1 overflow-y-auto border-b border-white/10 lg:max-h-none lg:border-b-0 lg:border-r">
                {visibleElements.map((el) => (
                  <li key={el.id}>
                    <button
                      type="button"
                      onClick={() => setSelectedElementId(el.id)}
                      className={`w-full px-3 py-2 text-left text-sm ${
                        selectedElementId === el.id ? "bg-violet-500/15" : ""
                      }`}
                    >
                      <div className="font-medium text-zinc-200">{el.label}</div>
                      <div className="text-[10px] text-zinc-500">
                        {el.semantic} ·{" "}
                        {el.status === "confirmed"
                          ? "인식 완료"
                          : el.status === "ai_suggested"
                            ? "검토 필요"
                            : "미정의"}
                      </div>
                    </button>
                  </li>
                ))}
              </ul>
              <div className="flex-1 p-3">
                {!selected ? (
                  <p className="text-xs text-zinc-500">요소를 선택하세요.</p>
                ) : (
                  <div className="space-y-3 text-sm">
                    <label className="block text-xs text-zinc-400">
                      {copy.label}
                      <input
                        value={selected.label}
                        onChange={(e) => updateSelected({ label: e.target.value })}
                        className="mt-1 w-full rounded-lg border border-white/10 bg-black/40 px-2 py-1.5"
                      />
                    </label>
                    <label className="block text-xs text-zinc-400">
                      {copy.semantic}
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
                    <label className="block text-xs text-zinc-400">
                      {copy.selector}
                      <input
                        value={selected.selectorHint}
                        onChange={(e) => updateSelected({ selectorHint: e.target.value })}
                        className="mt-1 w-full rounded-lg border border-white/10 bg-black/40 px-2 py-1.5 font-mono text-xs"
                      />
                    </label>
                    <div>
                      <span className="text-xs text-zinc-400">{copy.interactions}</span>
                      <div className="mt-1 flex flex-wrap gap-2">
                        {INTERACTIONS.map((kind) => (
                          <label key={kind} className="flex items-center gap-1 text-xs">
                            <input
                              type="checkbox"
                              checked={selected.interactions.includes(kind)}
                              onChange={(e) => {
                                const next = e.target.checked
                                  ? [...selected.interactions, kind]
                                  : selected.interactions.filter((x) => x !== kind);
                                updateSelected({ interactions: next });
                              }}
                            />
                            {kind}
                          </label>
                        ))}
                      </div>
                    </div>
                    <label className="block text-xs text-zinc-400">
                      {copy.validationKind}
                      <select
                        value={selected.validation?.kind ?? "element_visible"}
                        onChange={(e) =>
                          updateSelected({
                            validation: {
                              kind: e.target.value as NonNullable<DomainElement["validation"]>["kind"],
                              expect: selected.validation?.expect,
                              selectorHint: selected.selectorHint,
                            },
                          })
                        }
                        className="mt-1 w-full rounded-lg border border-white/10 bg-black/40 px-2 py-1.5"
                      >
                        <option value="element_visible">element_visible</option>
                        <option value="text_present">text_present</option>
                        <option value="url_contains">url_contains</option>
                        <option value="custom">custom</option>
                      </select>
                    </label>
                    <label className="block text-xs text-zinc-400">
                      {copy.validationExpect}
                      <input
                        value={selected.validation?.expect ?? ""}
                        onChange={(e) =>
                          updateSelected({
                            validation: {
                              kind: selected.validation?.kind ?? "custom",
                              expect: e.target.value,
                              selectorHint: selected.selectorHint,
                            },
                          })
                        }
                        className="mt-1 w-full rounded-lg border border-white/10 bg-black/40 px-2 py-1.5"
                      />
                    </label>
                    <div className="flex gap-2 pt-2">
                      <button
                        type="button"
                        onClick={confirmSelected}
                        className="flex-1 rounded-lg bg-emerald-600/80 py-2 text-xs text-white"
                      >
                        {copy.confirmElement}
                      </button>
                      <button
                        type="button"
                        onClick={rejectSelected}
                        className="rounded-lg border border-red-500/30 px-3 py-2 text-xs text-red-300"
                      >
                        {copy.rejectElement}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          ) : null}

          {sideTab === "procedure" ? (
            <div className="flex-1 overflow-y-auto p-3 text-sm">
              {!selectedBundle ? (
                <p className="text-xs text-zinc-500">Element를 선택하면 8단위 지식이 표시됩니다.</p>
              ) : (
                <ul className="space-y-2">
                  {selectedBundle.atoms.map((atom) => (
                    <li key={atom.id} className="rounded-lg border border-white/10 bg-black/20 p-2">
                      <div className="text-[10px] text-violet-300/90">
                        {KNOWLEDGE_UNIT_LABELS_KO[atom.kind as KnowledgeUnitKind]}
                      </div>
                      <textarea
                        value={atom.summary}
                        onChange={(e) =>
                          patchProcedureAtom(selectedBundle.elementId, atom.id, {
                            summary: e.target.value,
                            status: "ai_draft",
                          })
                        }
                        rows={2}
                        className="mt-1 w-full rounded border border-white/10 bg-black/40 px-2 py-1 text-xs"
                      />
                      {atom.detail ? (
                        <p className="mt-1 text-[10px] text-zinc-500">{atom.detail}</p>
                      ) : null}
                      <button
                        type="button"
                        onClick={() =>
                          patchProcedureAtom(selectedBundle.elementId, atom.id, {
                            status: "confirmed",
                          })
                        }
                        className="mt-2 text-[10px] text-emerald-400"
                      >
                        {copy.confirmAtom}
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ) : null}

          {sideTab === "questions" ? (
            <ul className="flex-1 overflow-y-auto p-3 text-sm">
              {teachingQuestions.length === 0 ? (
                <li className="text-xs text-zinc-500">지금은 추가 질문이 없습니다.</li>
              ) : (
                teachingQuestions.map((q) => (
                  <li
                    key={q.id}
                    className="mb-2 rounded-lg border border-amber-500/20 bg-amber-500/5 px-3 py-2 text-xs text-amber-100/90"
                  >
                    {q.promptKo}
                  </li>
                ))
              )}
            </ul>
          ) : null}

          {sideTab === "action" ? (
            <ul className="flex-1 overflow-y-auto p-3 text-sm">
              {agentActions.length === 0 ? (
                <li className="text-xs text-zinc-500">Element를 확정하면 Agent가 Action 초안을 제안합니다.</li>
              ) : (
                agentActions.map((a) => (
                  <li key={a.id} className="mb-2 rounded-lg bg-white/5 px-3 py-2">
                    <div className="font-medium">{a.title}</div>
                    <div className="text-[10px] text-zinc-500">
                      {a.semantic} · {a.interaction}
                    </div>
                  </li>
                ))
              )}
            </ul>
          ) : null}

          {sideTab === "agent" ? (
            <div className="flex-1 overflow-y-auto p-3 text-sm">
              <p className="mb-2 text-xs text-zinc-500">{copy.agentPreviewNote}</p>
              {capabilityDraft ? (
                <pre className="overflow-auto rounded-lg bg-black/40 p-2 text-[11px] text-zinc-400">
                  {JSON.stringify(capabilityDraft, null, 2)}
                </pre>
              ) : (
                <p className="text-xs text-zinc-500">Domain 저장 후 Agent Capability 초안이 표시됩니다.</p>
              )}
            </div>
          ) : null}
        </section>
      </div>
    </div>
  );
}
