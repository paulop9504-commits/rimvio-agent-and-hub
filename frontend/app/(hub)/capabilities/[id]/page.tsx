import Link from "next/link";
import { notFound } from "next/navigation";
import { HubPageHeader } from "@/components/hub/hub-page-header";
import { getCapabilityById } from "@/lib/server/capabilities";

export default async function CapabilityDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const capability = await getCapabilityById(id);
  if (!capability) {
    notFound();
  }

  return (
    <>
      <HubPageHeader
        title={capability.title}
        description={capability.description ?? undefined}
        action={{ href: `/actions/new?capabilityId=${capability.id}`, label: "Action 추가" }}
      />
      <p className="mb-6 font-mono text-sm text-violet-300/90">{capability.key}</p>
      <section>
        <h2 className="text-sm font-semibold text-zinc-300">연결된 Action</h2>
        {capability.actions.length === 0 ? (
          <p className="mt-3 text-sm text-zinc-500">아직 Action이 없습니다.</p>
        ) : (
          <ul className="mt-3 space-y-2">
            {capability.actions.map((action) => (
              <li key={action.id}>
                <Link
                  href={`/actions/${action.id}`}
                  className="flex items-center justify-between rounded-xl border border-zinc-800 bg-zinc-900/40 px-4 py-3 text-sm hover:border-zinc-700"
                >
                  <span className="text-zinc-100">{action.title}</span>
                  <span className="font-mono text-xs text-zinc-500">{action.key}</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
