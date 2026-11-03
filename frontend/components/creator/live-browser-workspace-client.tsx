"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type {
  DomainKnowledge,
  LiveBrowserElementHint,
  LiveBrowserSession,
  RecordedBrowserStep,
} from "@rimvio/shared";
import { isApiOk } from "@rimvio/shared";
import {
  createLiveBrowserSession,
  getLiveBrowserRecording,
  getLiveBrowserSession,
  postLiveBrowserAction,
} from "@/lib/api/live-browser-client";
import { saveDomainWorkspaceDraft } from "@/lib/creator/domain-workspace-storage";
import { liveBrowserCopy as copy } from "@/lib/mvp/live-browser-copy";
import { IntegrationBanner } from "@/components/mvp/integration-banner";

function normalizeUrlInput(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) {
    return "";
  }
  return /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
}

function recordingToDomain(session: LiveBrowserSession, steps: RecordedBrowserStep[]): DomainKnowledge {
  const now = new Date().toISOString();
  const pageUrl = session.currentUrl ?? session.latestFrame?.url ?? "";
  const labels = (session.latestFrame?.elements ?? []).map((el) => ({
    id: el.id,
    label: el.label,
    role: el.role,
    selectorHint: el.selectorHint,
    pageUrl,
  }));
  return {
    id: `live-browser-${session.sessionId.slice(0, 8)}`,
    ownerId: "workspace-local",
    siteUrl: pageUrl,
    siteHost: safeHost(pageUrl),
    title: session.latestFrame?.title ?? safeHost(pageUrl),
    status: "draft",
    version: "0.1.0",
    createdAt: now,
    updatedAt: now,
    pages: [
      {
        url: pageUrl,
        title: session.latestFrame?.title ?? pageUrl,
        actionLabels: labels,
      },
    ],
    elements: [],
    siteActions: [],
    procedureBundles: [],
    knowledgeAtoms: [],
  };
}

export function LiveBrowserWorkspaceClient() {
  const [url, setUrl] = useState<string>(copy.urlPlaceholder);
  const [session, setSession] = useState<LiveBrowserSession | null>(null);
  const [steps, setSteps] = useState<RecordedBrowserStep[]>([]);
  const [typeText, setTypeText] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [runtimeConnected, setRuntimeConnected] = useState<boolean | null>(null);
  const [highlightId, setHighlightId] = useState<string | null>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const pollRef = useRef<number | null>(null);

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

  const refreshRecording = useCallback(async (sessionId: string) => {
    const res = await getLiveBrowserRecording(sessionId);
    if (isApiOk(res)) {
      setSteps(res.data.recording.steps);
    }
  }, []);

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
    pollRef.current = window.setInterval(() => void tick(), 2000);
    return () => {
      if (pollRef.current) {
        window.clearInterval(pollRef.current);
      }
    };
  }, [session?.sessionId]);

  async function onStart() {
    const normalized = normalizeUrlInput(url);
    if (!normalized) {
      setError("URL을 입력하세요.");
      return;
    }
    setLoading(true);
    setError(null);
    setSteps([]);
    const res = await createLiveBrowserSession({ url: normalized });
    setLoading(false);
    if (!isApiOk(res)) {
      setError(res.message);
      setSession(null);
      return;
    }
    setSession(res.data.session);
    await refreshRecording(res.data.session.sessionId);
  }

  async function sendClick(normX: number, normY: number) {
    if (!session?.sessionId) {
      return;
    }
    setLoading(true);
    const res = await postLiveBrowserAction(session.sessionId, {
      action: { type: "click", x: normX, y: normY },
    });
    setLoading(false);
    if (!isApiOk(res)) {
      setError(res.message);
      return;
    }
    setSession(res.data.session);
    if (res.data.recordedStep) {
      setSteps((prev) => [...prev, res.data.recordedStep!]);
    } else {
      await refreshRecording(session.sessionId);
    }
  }

  async function sendType() {
    if (!session?.sessionId || !typeText.trim()) {
      return;
    }
    setLoading(true);
    const res = await postLiveBrowserAction(session.sessionId, {
      action: { type: "type", text: typeText, submit: true },
    });
    setLoading(false);
    if (!isApiOk(res)) {
      setError(res.message);
      return;
    }
    setTypeText("");
    setSession(res.data.session);
    await refreshRecording(session.sessionId);
  }

  async function sendScroll() {
    if (!session?.sessionId) {
      return;
    }
    setLoading(true);
    const res = await postLiveBrowserAction(session.sessionId, {
      action: { type: "scroll", deltaY: 480 },
    });
    setLoading(false);
    if (isApiOk(res)) {
      setSession(res.data.session);
      await refreshRecording(session.sessionId);
    }
  }

  function onViewportClick(e: React.MouseEvent<HTMLDivElement>) {
    const el = viewportRef.current;
    if (!el || !session?.latestFrame?.screenshotJpegBase64) {
      return;
    }
    const rect = el.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    if (x < 0 || x > 1 || y < 0 || y > 1) {
      return;
    }
    void sendClick(x, y);
  }

  function exportDraft() {
    if (!session) {
      return;
    }
    const domain = recordingToDomain(session, steps);
    saveDomainWorkspaceDraft({
      url,
      previewUrl: session.currentUrl ?? url,
      domain,
      updatedAt: new Date().toISOString(),
    });
  }

  const frame = session?.latestFrame;
  const elements: LiveBrowserElementHint[] = frame?.elements ?? [];

  const layerChips = useMemo(
    () => [
      copy.layers.liveBrowser,
      copy.layers.automation,
      copy.layers.runtime,
      copy.layers.computerUse,
    ],
    [],
  );

  return (
    <div className="flex min-h-[calc(100dvh-8rem)] flex-col">
      <IntegrationBanner
        stubActive={runtimeConnected === false}
        backendSlot="Browser Runtime (@rimvio/browser-runtime · Playwright)"
        aiSlot="Computer Use — vision overlay (다음 단계)"
        lastError={error}
      />

      <header className="mb-4 space-y-3 border-b border-white/10 pb-4">
        <div className="flex flex-col gap-2 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <h1 className="text-lg font-semibold text-zinc-100">{copy.title}</h1>
            <p className="mt-1 max-w-2xl text-sm text-zinc-400">{copy.lead}</p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {layerChips.map((label) => (
                <span
                  key={label}
                  className="rounded-full border border-white/10 bg-white/5 px-2 py-0.5 text-[10px] text-zinc-400"
                >
                  {label}
                </span>
              ))}
            </div>
          </div>
          <p
            className={`text-xs ${runtimeConnected ? "text-emerald-400" : "text-amber-400/90"}`}
          >
            {runtimeConnected ? copy.runtimeConnected : copy.runtimeMissing}
          </p>
        </div>

        {!runtimeConnected ? (
          <p className="rounded-xl border border-amber-500/20 bg-amber-500/5 px-3 py-2 text-xs text-amber-100/80">
            {copy.runtimeHelp}
          </p>
        ) : null}

        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <input
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            className="min-w-0 flex-1 rounded-xl border border-white/10 bg-black/40 px-3 py-2 text-sm text-zinc-100"
            placeholder={copy.urlPlaceholder}
            spellCheck={false}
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
              disabled={!session}
              onClick={() => session && void getLiveBrowserSession(session.sessionId).then((r) => isApiOk(r) && setSession(r.data.session))}
              className="rounded-xl border border-white/15 px-3 py-2 text-sm text-zinc-200 disabled:opacity-40"
            >
              {copy.refresh}
            </button>
            <button
              type="button"
              disabled={!session}
              onClick={exportDraft}
              className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-sm text-emerald-100 disabled:opacity-40"
            >
              {copy.exportCapability}
            </button>
            <Link
              href={copy.nextHref}
              className="rounded-xl border border-violet-500/40 px-3 py-2 text-sm text-violet-200"
            >
              {copy.nextInstruction}
            </Link>
          </div>
        </div>
      </header>

      <div className="grid min-h-0 flex-1 grid-cols-1 gap-3 lg:grid-cols-12 lg:gap-4">
        <section className="relative flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-black/30 lg:col-span-7">
          <div className="border-b border-white/10 px-3 py-2 text-xs font-medium text-zinc-400">
            {copy.liveView}
            {session?.status ? (
              <span className="ml-2 text-zinc-500">· {session.status}</span>
            ) : null}
          </div>
          <div
            ref={viewportRef}
            role="presentation"
            onClick={onViewportClick}
            className="relative min-h-[300px] flex-1 cursor-crosshair bg-zinc-950 lg:min-h-[480px]"
          >
            {!frame?.screenshotJpegBase64 ? (
              <p className="p-6 text-sm text-zinc-500">{copy.clickHint}</p>
            ) : (
              <>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={`data:image/jpeg;base64,${frame.screenshotJpegBase64}`}
                  alt=""
                  className="h-full w-full object-contain"
                  draggable={false}
                />
                {elements.map((el) => (
                  <button
                    key={el.id}
                    type="button"
                    title={el.label}
                    onClick={(e) => {
                      e.stopPropagation();
                      setHighlightId(el.id);
                      const cx = el.box.x + el.box.w / 2;
                      const cy = el.box.y + el.box.h / 2;
                      void sendClick(cx, cy);
                    }}
                    className={`absolute border-2 ${
                      highlightId === el.id ? "border-violet-400 bg-violet-500/20" : "border-cyan-400/60 bg-cyan-500/10"
                    }`}
                    style={{
                      left: `${el.box.x * 100}%`,
                      top: `${el.box.y * 100}%`,
                      width: `${el.box.w * 100}%`,
                      height: `${el.box.h * 100}%`,
                    }}
                  />
                ))}
              </>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-2 border-t border-white/10 p-2">
            <input
              value={typeText}
              onChange={(e) => setTypeText(e.target.value)}
              placeholder={copy.typeText}
              className="min-w-0 flex-1 rounded-lg border border-white/10 bg-black/40 px-2 py-1.5 text-sm"
            />
            <button
              type="button"
              disabled={!session || loading}
              onClick={() => void sendType()}
              className="rounded-lg bg-white/10 px-3 py-1.5 text-sm disabled:opacity-40"
            >
              {copy.sendType}
            </button>
            <button
              type="button"
              disabled={!session || loading}
              onClick={() => void sendScroll()}
              className="rounded-lg border border-white/10 px-3 py-1.5 text-sm disabled:opacity-40"
            >
              {copy.scrollDown}
            </button>
          </div>
        </section>

        <section className="flex flex-col rounded-2xl border border-white/10 bg-black/30 lg:col-span-2">
          <div className="border-b border-white/10 px-3 py-2 text-xs font-medium text-zinc-400">
            {copy.overlays}
          </div>
          <ul className="max-h-[520px] overflow-y-auto text-sm">
            {elements.length === 0 ? (
              <li className="p-3 text-xs text-zinc-500">Runtime 프레임 대기 중</li>
            ) : (
              elements.map((el) => (
                <li key={el.id}>
                  <button
                    type="button"
                    onClick={() => setHighlightId(el.id)}
                    className="w-full border-b border-white/5 px-3 py-2 text-left hover:bg-white/5"
                  >
                    <div className="font-medium text-zinc-200">{el.label}</div>
                    <div className="font-mono text-[10px] text-zinc-500">{el.role}</div>
                  </button>
                </li>
              ))
            )}
          </ul>
        </section>

        <section className="flex flex-col rounded-2xl border border-white/10 bg-black/30 lg:col-span-3">
          <div className="border-b border-white/10 px-3 py-2 text-xs font-medium text-zinc-400">
            {copy.recording}
          </div>
          <ol className="flex-1 overflow-y-auto p-3 text-sm">
            {steps.length === 0 ? (
              <li className="text-xs text-zinc-500">{copy.recordingEmpty}</li>
            ) : (
              steps.map((s) => (
                <li key={s.id} className="mb-2 rounded-lg bg-white/5 px-2 py-1.5">
                  <span className="text-[10px] text-zinc-500">{s.order}.</span> {s.summary}
                </li>
              ))
            )}
          </ol>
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
