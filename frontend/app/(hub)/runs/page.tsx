import Link from "next/link";
import { HubEmptyState } from "@/components/hub/hub-empty-state";
import { HubPageHeader } from "@/components/hub/hub-page-header";
import { HubExecutionStatusBadge } from "@/components/hub/hub-status-badge";
import { hubCopy } from "@/lib/hub/copy-ko";
import { listOwnExecutions } from "@/lib/server/executions";
import { isSupabaseConfigured } from "@/lib/server/supabase";

export default async function RunsPage() {
  const items = isSupabaseConfigured() ? await listOwnExecutions().catch(() => []) : [];

  return (
    <>
      <HubPageHeader
        title={hubCopy.nav.runs}
        description="Runtime 실행 상태·로그·Evidence는 상세 화면에서 확인합니다."
      />
      {items.length === 0 ? (
        <HubEmptyState message={hubCopy.empty.runs} />
      ) : (
        <ul className="space-y-3">
          {items.map((run) => (
            <li key={run.id}>
              <Link
                href={`/runs/${run.id}`}
                className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-zinc-800 bg-zinc-900/50 px-5 py-4 transition hover:border-violet-500/35"
              >
                <div>
                  <p className="font-medium text-zinc-100">
                    {run.action?.title ?? run.loop?.title ?? "Execution"}
                  </p>
                  <p className="mt-1 text-xs text-zinc-500">
                    {new Date(run.created_at).toLocaleString("ko-KR")}
                  </p>
                </div>
                <HubExecutionStatusBadge status={run.status} />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
