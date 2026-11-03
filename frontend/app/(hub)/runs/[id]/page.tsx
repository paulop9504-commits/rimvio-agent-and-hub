import { notFound } from "next/navigation";
import { HubExecutionStatusBadge } from "@/components/hub/hub-status-badge";
import { HubPageHeader } from "@/components/hub/hub-page-header";
import { getExecutionById } from "@/lib/server/executions";

export default async function RunDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const execution = await getExecutionById(id);
  if (!execution) {
    notFound();
  }

  return (
    <>
      <HubPageHeader
        title={execution.action?.title ?? "실행 상세"}
        description={execution.loop?.goal ?? execution.loop?.title ?? undefined}
      />
      <div className="mb-6">
        <HubExecutionStatusBadge status={execution.status} />
      </div>
      <section className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-5">
          <h2 className="text-sm font-semibold text-zinc-300">결과 요약</h2>
          <dl className="mt-3 space-y-2 text-sm text-zinc-400">
            <div className="flex justify-between gap-4">
              <dt>시작</dt>
              <dd>{execution.started_at ? new Date(execution.started_at).toLocaleString("ko-KR") : "—"}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt>완료</dt>
              <dd>
                {execution.completed_at
                  ? new Date(execution.completed_at).toLocaleString("ko-KR")
                  : "—"}
              </dd>
            </div>
          </dl>
        </div>
        <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-5">
          <h2 className="text-sm font-semibold text-zinc-300">Execution Log</h2>
          {execution.logs.length === 0 ? (
            <p className="mt-3 text-sm text-zinc-500">로그가 아직 없습니다.</p>
          ) : (
            <ul className="mt-3 max-h-80 space-y-2 overflow-y-auto text-sm">
              {execution.logs.map((log) => (
                <li
                  key={log.id}
                  className="rounded-lg border border-zinc-800/80 bg-zinc-950/60 px-3 py-2"
                >
                  <span className="text-xs uppercase text-zinc-600">{log.level}</span>
                  <p className="text-zinc-300">{log.message}</p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </>
  );
}
