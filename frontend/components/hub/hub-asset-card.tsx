"use client";

import Link from "next/link";
import { HubCatalogIcon } from "@/components/hub/hub-catalog-icon";
import { hubCopy } from "@/lib/hub/copy-ko";
import type { HubCatalogItem } from "@/lib/hub/catalog";

function formatUseCount(count: number): string {
  if (count >= 1000) {
    return `${(count / 1000).toFixed(1).replace(/\.0$/, "")}k`;
  }
  return String(count);
}

function trustLabel(tier: HubCatalogItem["trustTier"]): string | null {
  if (tier === "trusted_publisher") {
    return hubCopy.home.trustPublisher;
  }
  if (tier === "verified") {
    return hubCopy.home.trustVerified;
  }
  if (tier === "tested") {
    return hubCopy.home.trustTested;
  }
  if (tier === "community") {
    return hubCopy.home.trustCommunity;
  }
  return null;
}

function badgeLabel(badge: HubCatalogItem["badge"]): string | null {
  if (badge === "verified") {
    return hubCopy.home.badgeVerified;
  }
  if (badge === "popular") {
    return hubCopy.home.badgePopular;
  }
  if (badge === "trending") {
    return hubCopy.home.badgeTrending;
  }
  return null;
}

export function HubAssetCard({ item, compact }: { item: HubCatalogItem; compact?: boolean }) {
  const badge = badgeLabel(item.badge);
  const trust = trustLabel(item.trustTier);

  return (
    <article
      className={`hub-glass group flex flex-col rounded-2xl p-4 shadow-sm transition hover:border-violet-500/30 hover:shadow-[0_8px_32px_rgba(0,0,0,0.35)] ${
        compact ? "min-h-[200px]" : "min-h-[220px]"
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-600/20 text-violet-300">
          <HubCatalogIcon icon={item.icon} />
        </div>
        <div className="flex items-center gap-2">
          {badge ? (
            <span className="rounded-md bg-violet-600/25 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-violet-200">
              {badge}
            </span>
          ) : null}
          <button
            type="button"
            className="rounded-lg p-1 text-zinc-500 transition hover:bg-white/5 hover:text-violet-300"
            aria-label="북마크"
          >
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" aria-hidden>
              <path
                d="M7 4h10a1 1 0 011 1v15l-6-3-6 3V5a1 1 0 011-1Z"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        </div>
      </div>
      <Link href={item.href} className="mt-3 block flex-1">
        <h3 className="text-[15px] font-semibold leading-snug text-zinc-50 group-hover:text-white">
          {item.title}
        </h3>
        <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-zinc-500">
          {item.description}
        </p>
        {trust ? (
          <span className="mt-2 inline-block rounded-md border border-white/10 bg-black/20 px-2 py-0.5 text-[10px] font-medium text-zinc-400">
            {trust}
          </span>
        ) : null}
      </Link>
      <div className="mt-4 flex items-center justify-between gap-2 border-t border-white/5 pt-3">
        <div className="flex min-w-0 items-center gap-2">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-zinc-800 text-[10px] font-medium text-zinc-400">
            {item.authorLabel.slice(0, 2).toUpperCase()}
          </span>
          <span className="truncate text-xs text-zinc-500">{item.authorLabel}</span>
        </div>
        <div className="flex shrink-0 items-center gap-2 text-xs text-zinc-500">
          {item.useCount != null ? (
            <span className="tabular-nums">{formatUseCount(item.useCount)}</span>
          ) : null}
          {item.rating != null ? (
            <span className="flex items-center gap-0.5 text-amber-400/90">
              <span aria-hidden>★</span>
              {item.rating.toFixed(1)}
            </span>
          ) : null}
        </div>
      </div>
      <Link
        href={item.href}
        className="mt-3 flex w-full items-center justify-center gap-1 rounded-xl border border-violet-500/40 bg-violet-600/15 py-2 text-sm font-medium text-violet-100 transition hover:bg-violet-600/30"
      >
        <span aria-hidden>+</span>
        {hubCopy.home.addToAgent}
      </Link>
    </article>
  );
}
