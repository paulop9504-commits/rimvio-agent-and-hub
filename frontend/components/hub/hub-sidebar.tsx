"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { HubLogoMark } from "@/components/hub/hub-logo";
import { hubCopy } from "@/lib/hub/copy-ko";

type NavItem = {
  href: string;
  label: string;
  disabled?: boolean;
  match?: (pathname: string) => boolean;
};

const NAV: NavItem[] = [
  { href: "/", label: "Home", match: (p) => p === "/" },
  { href: "/join", label: "참여하기", match: (p) => p.startsWith("/join") },
  { href: "/workspace", label: "Agent Workspace", match: (p) => p.startsWith("/workspace") },
  {
    href: "/capabilities",
    label: "Hub",
    match: (p) =>
      p.startsWith("/capabilities") ||
      p.startsWith("/actions") ||
      p.startsWith("/developer"),
  },
  {
    href: "/creator/domain",
    label: "Creator",
    match: (p) => p.startsWith("/creator"),
  },
  { href: "/design", label: "Design", match: (p) => p.startsWith("/design") },
  { href: "/analytics", label: "Analytics", disabled: true },
  { href: "/settings", label: hubCopy.nav.settings, disabled: true },
];

export function HubSidebar({ displayName }: { displayName: string }) {
  const pathname = usePathname();
  const initials =
    displayName
      .split(/\s+/)
      .map((part) => part[0])
      .join("")
      .slice(0, 2)
      .toUpperCase() || "G";

  return (
    <aside className="flex w-[240px] shrink-0 flex-col border-r border-white/[0.06] bg-[#08080c] px-4 py-5">
      <Link href="/" className="mb-8 flex items-center gap-2.5 px-1">
        <HubLogoMark />
        <span className="text-[17px] font-bold tracking-tight text-zinc-50">Rimvio</span>
      </Link>
      <nav className="flex flex-1 flex-col gap-1">
        {NAV.map((item) => {
          const active = item.match ? item.match(pathname) : pathname === item.href;
          if (item.disabled) {
            return (
              <span key={item.label} className="rounded-xl px-3 py-2.5 text-sm text-zinc-600">
                {item.label}
              </span>
            );
          }
          return (
            <Link
              key={item.label}
              href={item.href}
              className={`rounded-xl px-3 py-2.5 text-sm transition ${
                active
                  ? "bg-violet-600/20 font-medium text-violet-100"
                  : "text-zinc-500 hover:bg-white/[0.04] hover:text-zinc-200"
              }`}
            >
              {item.label}
            </Link>
          );
        })}
      </nav>
      <div className="hub-glass mt-6 rounded-2xl p-4">
        <p className="text-sm font-semibold leading-snug text-zinc-100">{hubCopy.sidebar.upgradeTitle}</p>
        <p className="mt-2 text-[11px] leading-relaxed text-zinc-500">{hubCopy.sidebar.upgradeBody}</p>
        <Link
          href="/developer/publish"
          className="mt-4 flex w-full items-center justify-center rounded-xl bg-violet-600 py-2.5 text-xs font-semibold text-white transition hover:bg-violet-500"
        >
          {hubCopy.sidebar.upgradeCta}
        </Link>
      </div>
      <div className="mt-4 flex items-center gap-3 border-t border-white/[0.06] px-1 pt-4">
        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-zinc-800 text-xs font-medium text-zinc-300">
          {initials}
        </span>
        <span className="truncate text-sm text-zinc-400">{displayName}</span>
      </div>
      <div className="mt-3 space-y-1 px-1 text-xs">
        <Link href="/runs" className="block text-zinc-600 hover:text-zinc-400">
          {hubCopy.nav.runs}
        </Link>
        <Link href="/instructions" className="block text-zinc-600 hover:text-zinc-400">
          {hubCopy.nav.instructions}
        </Link>
      </div>
    </aside>
  );
}
