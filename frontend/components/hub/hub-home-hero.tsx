"use client";

import { useRef } from "react";
import { useHubSearch } from "@/components/hub/hub-search-context";
import { HubEcosystemOrbit } from "@/components/hub/hub-ecosystem-orbit";
import { hubCopy } from "@/lib/hub/copy-ko";

export function HubHomeHero() {
  const { query, setQuery } = useHubSearch();
  const inputRef = useRef<HTMLInputElement>(null);

  function submitSearch() {
    inputRef.current?.blur();
    window.scrollTo({ top: 420, behavior: "smooth" });
  }

  return (
    <section className="hub-hero-glow relative overflow-hidden rounded-2xl border border-white/10 px-6 py-8 md:px-8 md:py-10">
      <div className="relative flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
        <div className="max-w-xl space-y-4">
          <h1 className="text-2xl font-bold leading-snug tracking-tight text-zinc-50 md:text-[1.65rem]">
            {hubCopy.home.title}
          </h1>
          <p className="text-[15px] leading-relaxed text-zinc-400">{hubCopy.home.lead}</p>
          <div className="flex max-w-md items-center gap-2 rounded-full border border-white/10 bg-black/30 p-1.5 pl-4 shadow-sm backdrop-blur-md">
            <label htmlFor="hub-hero-search" className="sr-only">
              {hubCopy.home.heroSearchPlaceholder}
            </label>
            <input
              ref={inputRef}
              id="hub-hero-search"
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  submitSearch();
                }
              }}
              placeholder={hubCopy.home.heroSearchPlaceholder}
              className="min-w-0 flex-1 bg-transparent text-sm text-zinc-100 placeholder:text-zinc-500 focus:outline-none"
            />
            <button
              type="button"
              onClick={submitSearch}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-violet-600 text-white transition hover:bg-violet-500"
              aria-label={hubCopy.home.heroSearchCta}
            >
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" aria-hidden>
                <path
                  d="M5 12h14M13 6l6 6-6 6"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
          </div>
        </div>
        <HubEcosystemOrbit />
      </div>
    </section>
  );
}
