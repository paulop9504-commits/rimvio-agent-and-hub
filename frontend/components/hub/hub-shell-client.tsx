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
      <div className="flex min-h-screen bg-[#0b0b0f] text-zinc-100">
        <HubSidebar displayName={displayName} />
        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-20 border-b border-white/[0.06] bg-[#0b0b0f]/90 px-6 py-4 backdrop-blur-md">
            <div className="flex items-center gap-4">
              <div className="min-w-0 flex-1">
                <HubTopBar displayName={displayName} isLoggedIn={isLoggedIn} />
              </div>
              {!configured ? (
                <span className="hidden shrink-0 text-xs text-amber-500/90 lg:inline">
                  {hubCopy.status.supabaseMissing}
                </span>
              ) : null}
              {!isLoggedIn ? (
                <Link
                  href="/login"
                  className="hidden shrink-0 text-xs font-medium text-violet-300 hover:text-violet-200 lg:inline"
                >
                  로그인
                </Link>
              ) : null}
            </div>
          </header>
          <main className="flex-1 overflow-auto px-6 py-6">{children}</main>
        </div>
      </div>
    </HubSearchProvider>
  );
}
