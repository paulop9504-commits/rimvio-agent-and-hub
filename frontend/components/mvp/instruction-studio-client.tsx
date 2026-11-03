"use client";

import { useState } from "react";
import { isApiOk } from "@rimvio/shared";
import { compileInstruction } from "@/lib/api/mvp-client";
import { mvpCopy } from "@/lib/mvp/copy-ko";
import { IntegrationBanner } from "@/components/mvp/integration-banner";
import { StudioPanel } from "@/components/mvp/studio-panel";

export function InstructionStudioClient({ stubMode }: { stubMode: boolean }) {
  const [domainId, setDomainId] = useState("demo-domain-coupang");
  const [title, setTitle] = useState("쿠팡 생수 검색·비교");
  const [naturalLanguage, setNaturalLanguage] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [stepsPreview, setStepsPreview] = useState<string | null>(null);

  async function onCompile() {
    setLoading(true);
    setError(null);
    const res = await compileInstruction({
      domainId,
      title,
      naturalLanguage: naturalLanguage || mvpCopy.instruction.nlPlaceholder,
    });
    setLoading(false);
    if (!isApiOk(res)) {
      setError(res.message);
      setStepsPreview(null);
      return;
    }
    setStepsPreview(JSON.stringify(res.data.instruction, null, 2));
  }

  return (
    <>
      <IntegrationBanner
        stubActive={stubMode}
        backendSlot={mvpCopy.instruction.backendSlot}
        aiSlot={mvpCopy.instruction.aiSlot}
        lastError={error}
      />
      <div className="grid gap-4 lg:grid-cols-2">
        <StudioPanel title="메타">
          <label className="block text-xs text-zinc-500">domainId</label>
          <input
            value={domainId}
            onChange={(e) => setDomainId(e.target.value)}
            className="mt-1 w-full rounded-lg border border-white/10 bg-black/30 px-3 py-2 text-sm"
          />
          <label className="mt-3 block text-xs text-zinc-500">title</label>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="mt-1 w-full rounded-lg border border-white/10 bg-black/30 px-3 py-2 text-sm"
          />
        </StudioPanel>
        <StudioPanel title="자연어 Instruction">
          <textarea
            value={naturalLanguage}
            onChange={(e) => setNaturalLanguage(e.target.value)}
            rows={8}
            placeholder={mvpCopy.instruction.nlPlaceholder}
            className="w-full rounded-lg border border-white/10 bg-black/30 px-3 py-2 text-sm text-zinc-200"
          />
          <button
            type="button"
            disabled={loading}
            onClick={() => void onCompile()}
            className="mt-3 w-full rounded-xl bg-violet-600 py-2.5 text-sm font-medium text-white disabled:opacity-50"
          >
            {loading ? "컴파일 중…" : mvpCopy.instruction.compile}
          </button>
        </StudioPanel>
      </div>
      {stepsPreview ? (
        <StudioPanel title="구조화 결과" className="mt-4">
          <pre className="max-h-[360px] overflow-auto text-xs text-zinc-400">{stepsPreview}</pre>
        </StudioPanel>
      ) : null}
    </>
  );
}
