"use client";

import { hubCopy } from "@/lib/hub/copy-ko";
import { hubRecommendedCollections } from "@/lib/hub/home-meta";

export function HubCollectionsRow({
  activeCollectionId,
  collectionCounts,
  onSelect,
}: {
  activeCollectionId: string | null;
  collectionCounts: Record<string, number>;
  onSelect: (collectionId: string | null) => void;
}) {
  return (
    <section>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-semibold text-zinc-100">{hubCopy.home.recommendedCollections}</h2>
        {activeCollectionId ? (
          <button
            type="button"
            onClick={() => onSelect(null)}
            className="text-sm text-violet-300 hover:text-violet-200"
          >
            {hubCopy.home.clearCollection}
          </button>
        ) : null}
      </div>
      <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {hubRecommendedCollections.map((collection) => {
          const isActive = activeCollectionId === collection.id;
          const count = collectionCounts[collection.id] ?? collection.assetCount;
          return (
            <li key={collection.id}>
              <button
                type="button"
                onClick={() => onSelect(isActive ? null : collection.id)}
                className={`relative flex h-[120px] w-full flex-col justify-end overflow-hidden rounded-2xl border bg-gradient-to-br p-4 text-left transition ${collection.gradient} ${
                  isActive
                    ? "border-violet-400 ring-2 ring-violet-500/50"
                    : "border-white/10 hover:border-violet-500/40"
                }`}
              >
                <span className="relative z-10 text-sm font-semibold leading-snug text-zinc-50">
                  {collection.title}
                </span>
                <span className="relative z-10 mt-1 text-xs text-zinc-400">{count} assets</span>
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
