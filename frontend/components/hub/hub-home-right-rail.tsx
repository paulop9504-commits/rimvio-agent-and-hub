import Link from "next/link";
import { hubCopy } from "@/lib/hub/copy-ko";
import { hubWeeklyCreators } from "@/lib/hub/home-meta";

export function HubHomeRightRail({
  registerHref,
  className = "",
}: {
  registerHref: string;
  className?: string;
}) {
  return (
    <aside className={`flex w-full shrink-0 flex-col gap-4 xl:w-[280px] ${className}`}>
      <div className="hub-glass overflow-hidden rounded-2xl p-5">
        <div className="mb-3 flex h-16 items-end gap-1" aria-hidden>
          {[0, 1, 2].map((i) => (
            <span
              key={i}
              className="w-8 rounded-md bg-gradient-to-t from-violet-600/60 to-violet-400/30"
              style={{ height: `${28 + i * 12}px` }}
            />
          ))}
        </div>
        <p className="text-sm font-semibold text-zinc-100">{hubCopy.rail.getStartedTitle}</p>
        <p className="mt-1 text-xs leading-relaxed text-zinc-500">{hubCopy.rail.getStartedBody}</p>
        <Link
          href="/capabilities"
          className="mt-4 inline-flex text-sm font-medium text-violet-300 hover:text-violet-200"
        >
          {hubCopy.rail.getStartedCta}
        </Link>
      </div>

      <div className="hub-glass rounded-2xl p-5">
        <h2 className="text-sm font-semibold text-zinc-100">{hubCopy.rail.creatorsTitle}</h2>
        <ul className="mt-4 space-y-4">
          {hubWeeklyCreators.map((creator) => (
            <li key={creator.id} className="flex items-center justify-between gap-2">
              <div className="flex min-w-0 items-center gap-2">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-zinc-800 text-xs font-medium text-zinc-300">
                  {creator.name.slice(0, 2).toUpperCase()}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-zinc-200">{creator.name}</p>
                  <p className="truncate text-[11px] text-zinc-500">
                    {creator.handle} · {creator.usesLabel}
                  </p>
                </div>
              </div>
              <button
                type="button"
                disabled
                className="shrink-0 rounded-lg border border-white/10 px-2.5 py-1 text-[11px] text-zinc-500"
              >
                {hubCopy.rail.follow}
              </button>
            </li>
          ))}
        </ul>
      </div>

      <div className="hub-glass rounded-2xl p-5">
        <div
          className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-violet-600/25 text-violet-200"
          aria-hidden
        >
          ◫
        </div>
        <p className="text-sm font-semibold text-zinc-100">{hubCopy.rail.shareTitle}</p>
        <p className="mt-1 text-xs leading-relaxed text-zinc-500">{hubCopy.rail.shareBody}</p>
        <Link
          href={registerHref}
          className="mt-4 inline-flex rounded-xl bg-violet-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-violet-500"
        >
          {hubCopy.rail.shareCta}
        </Link>
      </div>
    </aside>
  );
}
