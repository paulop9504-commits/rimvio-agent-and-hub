"use client";

import Link from "next/link";
import { HubSearchProvider } from "@/components/hub/hub-search-context";
import { HubSidebar } from "@/components/hub/hub-sidebar";
import { HubTopBar } from "@/components/hub/hub-top-bar";
import { hubCopy } from "@/lib/hub/copy-ko";

export function HubShellClient({
  children,
  configured,
  displayName,
  isLoggedIn,
}: {
  children: React.ReactNode;
  configured: boolean;
  displayName: string;
  isLoggedIn: boolean;
}) {
  return (
    <HubSearchProvider>
      <div className="flex min-h-screen bg-[#111113] text-zinc-100">
        <HubSidebar displayName={displayName} />
        <div className="flex min-w-0 flex-1 flex-col">
          <header className="flex items-center gap-4 border-b border-zinc-800/90 bg-[#111113] py-3 pl-2 pr-6">
            <div className="min-w-0 flex-1">
              <HubTopBar />
            </div>
            <div className="flex shrink-0 items-center gap-3 text-sm">
              {!configured ? (
                <span className="text-xs text-amber-500/90">{hubCopy.status.supabaseMissing}</span>
              ) : null}
              {isLoggedIn ? (
                <span className="max-w-[8rem] truncate text-xs text-zinc-500">{displayName}</span>
              ) : (
                <Link
                  href="/login"
                  className="text-xs font-medium text-zinc-300 underline-offset-2 hover:underline"
                >
                  로그인
                </Link>
              )}
            </div>
          </header>
          <main className="flex-1 overflow-auto px-6 py-8">
            <div className="mx-auto max-w-6xl">{children}</div>
          </main>
        </div>
      </div>
    </HubSearchProvider>
  );
}
