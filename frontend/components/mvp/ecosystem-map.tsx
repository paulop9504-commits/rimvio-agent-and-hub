"use client";

import Link from "next/link";
import { useState } from "react";
import { mvpCopy } from "@/lib/mvp/copy-ko";

type MapNode = {
  id: string;
  label: string;
  href: string;
  branch: "creator" | "developer" | "market";
  description: string;
};

const NODES: MapNode[] = [
  {
    id: "domain",
    label: "Domain Builder",
    href: "/creator/domain",
    branch: "creator",
    description: "Live Browser · Element 의미 가르치기",
  },
  {
    id: "instruction",
    label: "Instruction Builder",
    href: "/creator/instruction",
    branch: "creator",
    description: "업무 방법·비교 규칙",
  },
  {
    id: "publish",
    label: "Capability & Publish",
    href: "/developer/publish",
    branch: "developer",
    description: "기능 등록 · Hub 게시",
  },
  {
    id: "market",
    label: "Marketplace",
    href: "/",
    branch: "market",
    description: "자산 검색 · 연결",
  },
  {
    id: "workspace",
    label: "Agent Workspace",
    href: "/workspace",
    branch: "market",
    description: "실행 · 결과 · 근거",
  },
];

const BRANCH_LABEL = {
  creator: "Creator Studio",
  developer: "Developer Studio",
  market: "Discover & Run",
} as const;

export function EcosystemMap() {
  const [active, setActive] = useState<MapNode>(NODES[1]!);

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_300px]">
      <div
        className="relative min-h-[420px] overflow-hidden rounded-2xl border border-white/10 bg-[#12121a]"
        style={{
          backgroundImage: "radial-gradient(circle, rgba(255,255,255,0.06) 1px, transparent 1px)",
          backgroundSize: "20px 20px",
        }}
      >
        <div className="absolute inset-0 flex items-center justify-center p-6">
          <div className="relative w-full max-w-lg">
            <div className="mx-auto mb-8 flex h-20 w-20 items-center justify-center rounded-2xl border border-violet-500/40 bg-violet-600/20 text-center text-xs font-bold text-violet-100">
              {mvpCopy.join.center}
            </div>
            <ul className="grid gap-3 sm:grid-cols-2">
              {NODES.map((node) => (
                <li key={node.id}>
                  <button
                    type="button"
                    onClick={() => setActive(node)}
                    className={`w-full rounded-xl border px-3 py-3 text-left text-sm transition ${
                      active.id === node.id
                        ? "border-violet-400 bg-violet-600/25 text-zinc-50 shadow-[0_0_24px_rgba(124,58,237,0.25)]"
                        : "border-white/10 bg-black/20 text-zinc-400 hover:border-white/20"
                    }`}
                  >
                    <span className="block text-[10px] uppercase tracking-wide text-zinc-500">
                      {BRANCH_LABEL[node.branch]}
                    </span>
                    <span className="mt-1 block font-medium">{node.label}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <p className="absolute bottom-4 left-4 right-4 text-center text-[11px] text-zinc-500">
          {mvpCopy.join.pipeline}
        </p>
      </div>
      <aside className="hub-glass flex flex-col rounded-2xl p-5">
        <p className="text-[10px] font-semibold uppercase tracking-wide text-violet-300/80">
          {BRANCH_LABEL[active.branch]}
        </p>
        <h2 className="mt-2 text-lg font-semibold text-zinc-50">{active.label}</h2>
        <p className="mt-2 text-sm leading-relaxed text-zinc-400">{active.description}</p>
        <Link
          href={active.href}
          className="mt-6 inline-flex justify-center rounded-xl bg-violet-600 py-2.5 text-sm font-medium text-white hover:bg-violet-500"
        >
          Open →
        </Link>
      </aside>
    </div>
  );
}
