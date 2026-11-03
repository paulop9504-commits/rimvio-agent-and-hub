import Link from "next/link";
import { hubCopy } from "@/lib/hub/copy-ko";

export function HubHomeHero({ registerHref }: { registerHref: string }) {
  return (
    <section className="flex flex-col gap-6 border-b border-zinc-800/80 pb-8 lg:flex-row lg:items-end lg:justify-between">
      <div className="max-w-xl space-y-3">
        <h1 className="text-[1.75rem] font-semibold tracking-tight text-zinc-50">
          {hubCopy.home.title}
        </h1>
        <p className="text-[15px] leading-relaxed text-zinc-300">{hubCopy.home.lead}</p>
        <p className="text-sm text-zinc-500">{hubCopy.home.sub}</p>
        <Link
          href={registerHref}
          className="inline-flex items-center gap-1.5 rounded-lg bg-violet-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-violet-500"
        >
          <span aria-hidden className="text-base leading-none">
            +
          </span>
          {hubCopy.home.registerItem}
        </Link>
      </div>
      <div className="hidden h-28 w-full max-w-xs shrink-0 rounded-xl border border-zinc-800 bg-zinc-900/40 lg:block">
        <div className="flex h-full flex-col justify-center gap-1 px-4 text-xs text-zinc-600">
          <p>Registry</p>
          <p className="text-zinc-500">Instruction · Capability · Action</p>
        </div>
      </div>
    </section>
  );
}
