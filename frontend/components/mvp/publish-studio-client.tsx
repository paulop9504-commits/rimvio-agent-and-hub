"use client";

import { useState } from "react";
import { isApiOk } from "@rimvio/shared";
import { discoverCapabilities, publishReleasePackage } from "@/lib/api/mvp-client";
import { mvpCopy } from "@/lib/mvp/copy-ko";
import { IntegrationBanner } from "@/components/mvp/integration-banner";
import { StudioPanel } from "@/components/mvp/studio-panel";
import Link from "next/link";

export function PublishStudioClient({ stubMode }: { stubMode: boolean }) {
  const [domainId, setDomainId] = useState("demo-domain-coupang");
  const [instructionId, setInstructionId] = useState("demo-instruction-water");
  const [capabilityId, setCapabilityId] = useState("demo-cap-search");
  const [title, setTitle] = useState("쿠팡 생수 비교 (MVP)");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [publishedJson, setPublishedJson] = useState<string | null>(null);

  async function onDiscover() {
    const res = await discoverCapabilities("쿠팡 생수");
    if (isApiOk(res) && res.data.hits[0]) {
      setCapabilityId(res.data.hits[0].manifest.capabilityId);
    }
  }

  async function onPublish() {
    setLoading(true);
    setError(null);
    const res = await publishReleasePackage({
      title,
      domainId,
      instructionId,
      capabilityId,
    });
    setLoading(false);
    if (!isApiOk(res)) {
      setError(res.message);
      return;
    }
    setPublishedJson(JSON.stringify(res.data, null, 2));
  }

  return (
    <>
      <IntegrationBanner
        stubActive={stubMode}
        backendSlot={mvpCopy.publish.backendSlot}
        lastError={error}
      />
      <StudioPanel title="Release bundle (분리 ID — backend persist)">
        <div className="grid gap-3 sm:grid-cols-2">
          {(
            [
              ["domainId", domainId, setDomainId],
              ["instructionId", instructionId, setInstructionId],
              ["capabilityId", capabilityId, setCapabilityId],
            ] as const
          ).map(([label, value, setValue]) => (
            <div key={label}>
              <label className="text-xs text-zinc-500">{label}</label>
              <input
                value={value}
                onChange={(e) => setValue(e.target.value)}
                className="mt-1 w-full rounded-lg border border-white/10 bg-black/30 px-3 py-2 font-mono text-xs"
              />
            </div>
          ))}
          <div className="sm:col-span-2">
            <label className="text-xs text-zinc-500">release title</label>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="mt-1 w-full rounded-lg border border-white/10 bg-black/30 px-3 py-2 text-sm"
            />
          </div>
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => void onDiscover()}
            className="rounded-xl border border-white/15 px-4 py-2 text-sm text-zinc-300"
          >
            Discovery 미리보기
          </button>
          <Link
            href="/actions/new"
            className="rounded-xl border border-white/15 px-4 py-2 text-sm text-zinc-300"
          >
            Capability / Action 등록 →
          </Link>
          <button
            type="button"
            disabled={loading}
            onClick={() => void onPublish()}
            className="rounded-xl bg-violet-600 px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
          >
            {loading ? "게시 중…" : mvpCopy.publish.publish}
          </button>
        </div>
      </StudioPanel>
      {publishedJson ? (
        <StudioPanel title="Published ReleasePackage" className="mt-4">
          <pre className="text-xs text-zinc-400">{publishedJson}</pre>
        </StudioPanel>
      ) : null}
    </>
  );
}
