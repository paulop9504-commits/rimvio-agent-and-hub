import Link from "next/link";
import { HubEmptyState } from "@/components/hub/hub-empty-state";
import { HubPageHeader } from "@/components/hub/hub-page-header";
import { hubCopy } from "@/lib/hub/copy-ko";
import { listOwnActions } from "@/lib/server/actions";
import { isSupabaseConfigured } from "@/lib/server/supabase";

export default async function ActionsPage() {
  const items = isSupabaseConfigured() ? await listOwnActions().catch(() => []) : [];

  return (
    <>
      <HubPageHeader
        title={hubCopy.nav.actions}
        description="행동 계약(Action Standard) — Instruction Compile 결과가 Hub에 올라옵니다."
        action={{ href: "/actions/new", label: hubCopy.action.create }}
      />
      {items.length === 0 ? (
        <HubEmptyState message={hubCopy.empty.actions} />
      ) : (
        <ul className="space-y-3">
          {items.map((action) => (
            <li key={action.id}>
              <Link
                href={`/actions/${action.id}`}
                className="block rounded-2xl border border-zinc-800 bg-zinc-900/50 px-5 py-4 transition hover:border-violet-500/35"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-medium text-zinc-100">{action.title}</p>
                  {action.capability ? (
                    <span className="text-xs text-zinc-500">{action.capability.title}</span>
                  ) : null}
                </div>
                <p className="mt-1 font-mono text-xs text-violet-300/80">{action.key}</p>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
