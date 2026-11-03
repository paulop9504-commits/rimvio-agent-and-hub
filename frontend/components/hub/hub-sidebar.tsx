"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { hubCopy } from "@/lib/hub/copy-ko";

type NavItem = {
  href: string;
  label: string;
  disabled?: boolean;
  hubHome?: boolean;
};

const NAV: NavItem[] = [
  { href: "/", label: "Home", hubHome: false },
  { href: "/creator", label: hubCopy.nav.creator, disabled: true },
  { href: "/", label: "Hub", hubHome: true },
  { href: "/runs", label: "Agent" },
  { href: "/analytics", label: "Analytics", disabled: true },
  { href: "/settings", label: hubCopy.nav.settings, disabled: true },
];

function isActive(pathname: string, item: NavItem): boolean {
  if (item.disabled) {
    return false;
  }
  if (item.hubHome) {
    return pathname === "/";
  }
  if (item.href === "/") {
    return false;
  }
  return pathname === item.href || pathname.startsWith(`${item.href}/`);
}

export function HubSidebar({ displayName }: { displayName: string }) {
  const pathname = usePathname();

  return (
    <aside className="flex w-[220px] shrink-0 flex-col border-r border-zinc-800/90 bg-[#0c0c0e] px-3 py-4">
      <Link href="/" className="mb-6 px-2 text-[15px] font-semibold tracking-tight text-zinc-100">
        Rimvio
      </Link>
      <nav className="flex flex-1 flex-col gap-0.5">
        {NAV.map((item) => {
          const active = isActive(pathname, item);
          if (item.disabled) {
            return (
              <span
                key={`${item.label}-${item.href}`}
                className="rounded-lg px-3 py-2 text-sm text-zinc-600"
              >
                {item.label}
              </span>
            );
          }
          return (
            <Link
              key={`${item.label}-${item.href}`}
              href={item.href}
              className={`rounded-lg px-3 py-2 text-sm transition ${
                active
                  ? "bg-zinc-800/90 font-medium text-zinc-100"
                  : "text-zinc-500 hover:bg-zinc-900 hover:text-zinc-300"
              }`}
            >
              {item.label}
            </Link>
          );
        })}
      </nav>
      <div className="mt-4 rounded-xl border border-zinc-800 bg-zinc-950/80 p-3">
        <p className="text-xs font-medium text-zinc-300">{hubCopy.sidebar.upgradeTitle}</p>
        <p className="mt-1 text-[11px] leading-relaxed text-zinc-600">{hubCopy.sidebar.upgradeBody}</p>
        <button
          type="button"
          disabled
          className="mt-3 w-full rounded-lg border border-zinc-700 bg-zinc-900 py-1.5 text-xs font-medium text-zinc-500"
        >
          {hubCopy.sidebar.upgradeCta}
        </button>
      </div>
      <div className="mt-3 flex items-center gap-2 border-t border-zinc-800/80 px-2 pt-3">
        <span className="flex h-8 w-8 items-center justify-center rounded-full border border-zinc-700 bg-zinc-900 text-xs text-zinc-400">
          {displayName.slice(0, 1).toUpperCase()}
        </span>
        <span className="truncate text-xs text-zinc-500">{displayName}</span>
      </div>
      <div className="mt-3 space-y-1 px-2 text-xs">
        <Link href="/capabilities" className="block text-zinc-600 hover:text-zinc-400">
          {hubCopy.nav.capabilities}
        </Link>
        <Link href="/actions" className="block text-zinc-600 hover:text-zinc-400">
          {hubCopy.nav.actions}
        </Link>
      </div>
    </aside>
  );
}
