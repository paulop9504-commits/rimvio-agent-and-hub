"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { hubCopy } from "@/lib/hub/copy-ko";
import type { Action, Capability } from "@/lib/types/domain";

type Mode = "create" | "edit";

export function ActionForm({
  mode,
  capabilities,
  initial,
}: {
  mode: Mode;
  capabilities: Capability[];
  initial?: Action & { capability_id: string };
}) {
  const router = useRouter();
  const [capabilityId, setCapabilityId] = useState(
    initial?.capability_id ?? capabilities[0]?.id ?? "",
  );
  const [key, setKey] = useState(initial?.key ?? "");
  const [title, setTitle] = useState(initial?.title ?? "");
  const [description, setDescription] = useState(initial?.description ?? "");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    setPending(true);
    try {
      if (mode === "create") {
        const res = await fetch("/api/actions", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            capabilityId,
            key,
            title,
            description: description || null,
          }),
        });
        const body = (await res.json()) as { action?: Action; error?: string };
        if (!res.ok || !body.action) {
          setError(body.error ?? "저장에 실패했습니다.");
          return;
        }
        router.push(`/actions/${body.action.id}`);
        router.refresh();
        return;
      }
      if (!initial) {
        return;
      }
      const res = await fetch(`/api/actions/${initial.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          description: description || null,
        }),
      });
      const body = (await res.json()) as { action?: Action; error?: string };
      if (!res.ok || !body.action) {
        setError(body.error ?? "수정에 실패했습니다.");
        return;
      }
      router.push(`/actions/${body.action.id}`);
      router.refresh();
    } finally {
      setPending(false);
    }
  }

  return (
    <form
      onSubmit={onSubmit}
      className="max-w-xl space-y-5 rounded-2xl border border-zinc-800 bg-zinc-900/50 p-6"
    >
      {mode === "create" ? (
        <>
          <label className="block space-y-1.5">
            <span className="text-sm text-zinc-400">Capability</span>
            <select
              value={capabilityId}
              onChange={(e) => setCapabilityId(e.target.value)}
              required
              className="w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-zinc-100"
            >
              {capabilities.length === 0 ? (
                <option value="">Capability를 먼저 등록하세요</option>
              ) : (
                capabilities.map((cap) => (
                  <option key={cap.id} value={cap.id}>
                    {cap.title} ({cap.key})
                  </option>
                ))
              )}
            </select>
          </label>
          <label className="block space-y-1.5">
            <span className="text-sm text-zinc-400">Action key</span>
            <input
              value={key}
              onChange={(e) => setKey(e.target.value)}
              required
              pattern="[a-z0-9._-]+"
              placeholder="product.search"
              className="w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2 font-mono text-sm text-zinc-100"
            />
          </label>
        </>
      ) : (
        <p className="font-mono text-sm text-zinc-500">{initial?.key}</p>
      )}
      <label className="block space-y-1.5">
        <span className="text-sm text-zinc-400">제목</span>
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
          className="w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-zinc-100"
        />
      </label>
      <label className="block space-y-1.5">
        <span className="text-sm text-zinc-400">설명</span>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={4}
          className="w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-zinc-100"
        />
      </label>
      {error ? <p className="text-sm text-red-400">{error}</p> : null}
      <button
        type="submit"
        disabled={pending || (mode === "create" && capabilities.length === 0)}
        className="rounded-xl bg-violet-600 px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
      >
        {pending ? "저장 중…" : hubCopy.action.save}
      </button>
    </form>
  );
}
