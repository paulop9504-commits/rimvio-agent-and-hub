import Link from "next/link";
import { HubEmptyState } from "@/components/hub/hub-empty-state";
import { HubPageHeader } from "@/components/hub/hub-page-header";
import { HubRegistryBadge } from "@/components/hub/hub-status-badge";
import { hubCopy } from "@/lib/hub/copy-ko";
import { listOwnCapabilities } from "@/lib/server/capabilities";
import { isSupabaseConfigured } from "@/lib/server/supabase";

export default async function CapabilitiesPage() {
  const items = isSupabaseConfigured() ? await listOwnCapabilities().catch(() => []) : [];

  return (
    <>
      <HubPageHeader
        title={hubCopy.nav.capabilities}
        description="Agent가 Hub에서 찾는 실행 능력 단위입니다."
      />
      {items.length === 0 ? (
        <HubEmptyState message={hubCopy.empty.capabilities} />
      ) : (
        <ul className="space-y-3">
          {items.map((cap) => (
            <li key={cap.id}>
              <Link
                href={`/capabilities/${cap.id}`}
                className="block rounded-2xl border border-zinc-800 bg-zinc-900/50 px-5 py-4 transition hover:border-violet-500/35"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-medium text-zinc-100">{cap.title}</p>
                  <HubRegistryBadge label="Registry" tone="active" />
                </div>
                <p className="mt-1 font-mono text-xs text-violet-300/80">{cap.key}</p>
                {cap.description ? (
                  <p className="mt-2 text-sm text-zinc-500">{cap.description}</p>
                ) : null}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
