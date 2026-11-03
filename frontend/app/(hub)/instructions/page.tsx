import Link from "next/link";
import { HubCatalogIcon } from "@/components/hub/hub-catalog-icon";
import { HubEmptyState } from "@/components/hub/hub-empty-state";
import { HubPageHeader } from "@/components/hub/hub-page-header";
import { hubCopy } from "@/lib/hub/copy-ko";
import { hubSeedCatalogItems } from "@/lib/hub/hub-seed-catalog";

export default function InstructionsPage() {
  const previews = hubSeedCatalogItems().filter((item) => item.kind === "instruction");

  return (
    <>
      <HubPageHeader
        title={hubCopy.nav.instructions}
        description="게시된 Instruction · Release Package · 검증 상태를 Hub에서 관리합니다."
      />
      <p className="mb-4 text-sm text-zinc-500">
        Hub Home의 Preview 카드는 데모입니다. Creator Publish 연동 후 이 목록이 SSOT가 됩니다.
      </p>
      {previews.length === 0 ? (
        <HubEmptyState message={hubCopy.empty.instructions} />
      ) : (
        <ul className="space-y-3">
          {previews.map((item) => (
            <li
              key={item.id}
              className="flex items-start gap-4 rounded-xl border border-zinc-800 bg-zinc-900/50 p-4"
            >
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-zinc-800 bg-zinc-950">
                <HubCatalogIcon icon={item.icon} />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="font-medium text-zinc-100">{item.title}</h2>
                  <span className="text-[10px] text-zinc-600">{hubCopy.home.demoBadge}</span>
                </div>
                <p className="mt-1 text-sm text-zinc-500">{item.description}</p>
              </div>
              <Link href="/" className="text-xs text-zinc-500 underline-offset-2 hover:underline">
                Hub에서 보기
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
