"use client";

import { mvpCopy } from "@/lib/mvp/copy-ko";

export function IntegrationBanner({
  backendSlot,
  aiSlot,
  stubActive,
  lastError,
}: {
  backendSlot?: string;
  aiSlot?: string;
  stubActive?: boolean;
  lastError?: string | null;
}) {
  return (
    <div className="mb-6 rounded-2xl border border-amber-500/25 bg-amber-500/10 px-4 py-3 text-sm">
      <p className="font-medium text-amber-100/90">
        {stubActive ? "MVP_STUB 데모 모드" : mvpCopy.integrationBanner}
      </p>
      {backendSlot ? (
        <p className="mt-1 font-mono text-xs text-amber-200/70">Backend: {backendSlot}</p>
      ) : null}
      {aiSlot ? <p className="mt-0.5 font-mono text-xs text-amber-200/70">AI: {aiSlot}</p> : null}
      {lastError ? <p className="mt-2 text-xs text-red-300">{lastError}</p> : null}
    </div>
  );
}
