"use client";

import { useState } from "react";
import { isApiOk } from "@rimvio/shared";
import type { AgentRunResult } from "@rimvio/shared";
import { getAgentRun, startAgentRun } from "@/lib/api/mvp-client";
import { mvpCopy } from "@/lib/mvp/copy-ko";
import { IntegrationBanner } from "@/components/mvp/integration-banner";
import { StudioPanel } from "@/components/mvp/studio-panel";

export function AgentWorkspaceClient({ stubMode }: { stubMode: boolean }) {
  const [utterance, setUtterance] = useState<string>(mvpCopy.workspace.defaultUtterance);
  const [releasePackageId, setReleasePackageId] = useState("demo-release-water");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<AgentRunResult | null>(null);

  async function onRun() {
    setLoading(true);
    setError(null);
    const res = await startAgentRun({
      utterance: utterance.trim(),
      releasePackageId: releasePackageId.trim() || undefined,
    });
    setLoading(false);
    if (!isApiOk(res)) {
      setError(res.message);
      setResult(null);
      return;
    }
    setResult(res.data);
  }

  async function onRefresh() {
    if (!result?.runId) {
      return;
    }
    const res = await getAgentRun(result.runId);
    if (isApiOk(res)) {
      setResult(res.data);
    }
  }

  return (
    <>
      <IntegrationBanner
        stubActive={stubMode}
        backendSlot={mvpCopy.workspace.backendSlot}
        lastError={error}
      />
      <StudioPanel title="요청">
        <textarea
          value={utterance}
          onChange={(e) => setUtterance(e.target.value)}
          rows={3}
          className="w-full rounded-lg border border-white/10 bg-black/30 px-3 py-2 text-sm"
        />
        <label className="mt-3 block text-xs text-zinc-500">releasePackageId (optional)</label>
        <input
          value={releasePackageId}
          onChange={(e) => setReleasePackageId(e.target.value)}
          className="mt-1 w-full rounded-lg border border-white/10 bg-black/30 px-3 py-2 font-mono text-xs"
        />
        <div className="mt-4 flex flex-wrap gap-2">
          <button
            type="button"
            disabled={loading}
            onClick={() => void onRun()}
            className="rounded-xl bg-violet-600 px-5 py-2.5 text-sm font-medium text-white disabled:opacity-50"
          >
            {loading ? "실행 중…" : mvpCopy.workspace.run}
          </button>
          <button
            type="button"
            onClick={() => void onRefresh()}
            className="rounded-xl border border-white/15 px-4 py-2.5 text-sm text-zinc-300"
          >
            상태 새로고침
          </button>
        </div>
      </StudioPanel>

      {result ? (
        <div className="mt-4 grid gap-4 lg:grid-cols-2">
          <StudioPanel title="실행 상태">
            <dl className="space-y-2 text-sm text-zinc-400">
              <div className="flex justify-between gap-2">
                <dt>runId</dt>
                <dd className="font-mono text-xs text-zinc-300">{result.runId}</dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt>stage</dt>
                <dd>{result.stage}</dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt>status</dt>
                <dd>{result.status}</dd>
              </div>
            </dl>
            {result.needsHumanApproval ? (
              <div className="mt-4 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-sm text-amber-100/90">
                {result.humanApprovalReason}
                <button
                  type="button"
                  disabled
                  className="mt-3 w-full rounded-lg bg-zinc-800 py-2 text-xs text-zinc-500"
                >
                  {mvpCopy.workspace.approve} (Field — backend)
                </button>
              </div>
            ) : null}
          </StudioPanel>
          <StudioPanel title={mvpCopy.workspace.compareTitle}>
            {result.compareRows?.length ? (
              <ul className="space-y-3">
                {result.compareRows.map((row) => (
                  <li
                    key={row.productId}
                    className="rounded-xl border border-white/10 bg-black/20 p-3 text-sm"
                  >
                    <p className="font-medium text-zinc-100">{row.title}</p>
                    <p className="mt-1 text-zinc-500">
                      {row.priceKrw.toLocaleString("ko-KR")}원 · {row.volumeLabel}
                      {row.shippingFeeKrw != null
                        ? ` · 배송 ${row.shippingFeeKrw.toLocaleString("ko-KR")}원`
                        : null}
                    </p>
                    <p className="mt-1 text-xs text-violet-300/90">
                      Score {row.score} — {row.rationale}
                    </p>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-zinc-500">compareRows — backend/AI</p>
            )}
          </StudioPanel>
        </div>
      ) : null}
    </>
  );
}
