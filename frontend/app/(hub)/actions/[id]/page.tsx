import Link from "next/link";
import { notFound } from "next/navigation";
import { HubPageHeader } from "@/components/hub/hub-page-header";
import { hubCopy } from "@/lib/hub/copy-ko";
import { getActionById } from "@/lib/server/actions";

export default async function ActionDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const action = await getActionById(id);
  if (!action) {
    notFound();
  }

  return (
    <>
      <HubPageHeader
        title={action.title}
        description={action.description ?? undefined}
        action={{ href: `/actions/${action.id}/edit`, label: hubCopy.action.edit }}
      />
      <dl className="max-w-xl space-y-4 rounded-2xl border border-zinc-800 bg-zinc-900/50 p-6 text-sm">
        <div>
          <dt className="text-zinc-500">key</dt>
          <dd className="mt-1 font-mono text-violet-300/90">{action.key}</dd>
        </div>
        {action.capability ? (
          <div>
            <dt className="text-zinc-500">Capability</dt>
            <dd className="mt-1">
              <Link
                href={`/capabilities/${action.capability.id}`}
                className="text-violet-300 underline-offset-2 hover:underline"
              >
                {action.capability.title}
              </Link>
            </dd>
          </div>
        ) : null}
        <div>
          <dt className="text-zinc-500">updated</dt>
          <dd className="mt-1 text-zinc-300">{new Date(action.updated_at).toLocaleString("ko-KR")}</dd>
        </div>
      </dl>
    </>
  );
}
