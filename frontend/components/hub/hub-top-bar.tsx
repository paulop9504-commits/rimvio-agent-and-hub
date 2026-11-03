"use client";

import { useEffect, useRef } from "react";
import { useHubSearch } from "@/components/hub/hub-search-context";
import { hubCopy } from "@/lib/hub/copy-ko";

export function HubTopBar() {
  const { query, setQuery } = useHubSearch();
  const inputRef = useRef<HTMLInputElement>(null);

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
    <div className="relative w-full">
      <label htmlFor="hub-search" className="sr-only">
        {hubCopy.home.searchPlaceholder}
      </label>
      <input
        ref={inputRef}
        id="hub-search"
        type="search"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder={hubCopy.home.searchPlaceholder}
        className="w-full rounded-lg border border-zinc-800 bg-zinc-900 py-2 pl-3 pr-14 text-sm text-zinc-200 placeholder:text-zinc-600 focus:border-zinc-700 focus:outline-none"
      />
      <kbd className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 rounded border border-zinc-700 bg-zinc-950 px-1.5 py-0.5 text-[10px] text-zinc-500">
        {hubCopy.home.searchShortcut}
      </kbd>
    </div>
  );
}
