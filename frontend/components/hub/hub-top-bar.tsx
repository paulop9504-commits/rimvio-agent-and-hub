"use client";

import { useEffect, useRef } from "react";
import { useHubSearch } from "@/components/hub/hub-search-context";
import { hubCopy } from "@/lib/hub/copy-ko";

export function HubTopBar({
  displayName,
  isLoggedIn,
}: {
  displayName: string;
  isLoggedIn: boolean;
}) {
  const { query, setQuery } = useHubSearch();
  const inputRef = useRef<HTMLInputElement>(null);
  const initials =
    displayName
      .split(/\s+/)
      .map((part) => part[0])
      .join("")
      .slice(0, 2)
      .toUpperCase() || "G";

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        inputRef.current?.focus();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <div className="flex w-full items-center gap-4">
      <div className="relative min-w-0 flex-1">
        <label htmlFor="hub-search" className="sr-only">
          {hubCopy.home.searchPlaceholder}
        </label>
        <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500">
          <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" aria-hidden>
            <circle cx="11" cy="11" r="6" stroke="currentColor" strokeWidth="1.75" />
            <path d="M16 16l4 4" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
          </svg>
        </span>
        <input
          ref={inputRef}
          id="hub-search"
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder={hubCopy.home.searchPlaceholder}
          className="w-full rounded-full border border-white/10 bg-white/[0.04] py-2.5 pl-10 pr-16 text-sm text-zinc-100 placeholder:text-zinc-600 focus:border-violet-500/40 focus:outline-none focus:ring-1 focus:ring-violet-500/30"
        />
        <kbd className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 rounded-md border border-white/10 bg-black/40 px-2 py-0.5 text-[10px] text-zinc-500">
          {hubCopy.home.searchShortcut}
        </kbd>
      </div>
      <button
        type="button"
        className="relative shrink-0 rounded-full p-2 text-zinc-400 transition hover:bg-white/5 hover:text-zinc-200"
        aria-label="알림"
      >
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" aria-hidden>
          <path
            d="M12 3a5 5 0 00-5 5v3.5L5 14.5h14l-2-3V8a5 5 0 00-5-5Z"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <path d="M10 18a2 2 0 004 0" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
        <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-red-500 ring-2 ring-[#0b0b0f]" />
      </button>
      <span
        className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full border border-white/10 bg-gradient-to-br from-violet-600/40 to-indigo-700/40 text-xs font-medium text-zinc-100"
        title={isLoggedIn ? displayName : "Guest"}
      >
        {initials}
      </span>
    </div>
  );
}
