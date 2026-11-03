"use client";

import { useState } from "react";
import { isApiOk } from "@rimvio/shared";
import { analyzeDomain } from "@/lib/api/mvp-client";
import { mvpCopy } from "@/lib/mvp/copy-ko";
import { IntegrationBanner } from "@/components/mvp/integration-banner";
import { StudioPanel } from "@/components/mvp/studio-panel";

export function DomainStudioClient({ stubMode }: { stubMode: boolean }) {
  const [url, setUrl] = useState<string>(mvpCopy.domain.urlPlaceholder);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [resultJson, setResultJson] = useState<string | null>(null);

  async function onAnalyze() {
    setLoading(true);
    setError(null);
    const res = await analyzeDomain({ url: url.trim() });
    setLoading(false);
    if (!isApiOk(res)) {
      setError(res.message);
      setResultJson(null);
      return;
    }
    setResultJson(JSON.stringify(res.data, null, 2));
  }

  return (
    <>
      <IntegrationBanner
        stubActive={stubMode}
        backendSlot={mvpCopy.domain.backendSlot}
        aiSlot={mvpCopy.domain.aiSlot}
        lastError={error}
      />
      <StudioPanel title="URL">
        <div className="flex flex-col gap-3 sm:flex-row">
          <input
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            className="min-w-0 flex-1 rounded-xl border border-white/10 bg-black/30 px-4 py-2.5 text-sm text-zinc-100"
            placeholder={mvpCopy.domain.urlPlaceholder}
          />
          <button
            type="button"
            disabled={loading}
            onClick={() => void onAnalyze()}
            className="rounded-xl bg-violet-600 px-5 py-2.5 text-sm font-medium text-white disabled:opacity-50"
          >
            {loading ? "분석 중…" : mvpCopy.domain.analyze}
          </button>
        </div>
      </StudioPanel>
      {resultJson ? (
        <StudioPanel title="분석 결과 (JSON — backend SSOT 미리보기)" className="mt-4">
          <pre className="max-h-[420px] overflow-auto text-xs text-zinc-400">{resultJson}</pre>
        </StudioPanel>
      ) : null}
    </>
  );
}
