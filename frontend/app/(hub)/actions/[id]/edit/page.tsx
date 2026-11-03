import { notFound } from "next/navigation";
import { HubPageHeader } from "@/components/hub/hub-page-header";
import { ActionForm } from "@/components/hub/action-form";
import { hubCopy } from "@/lib/hub/copy-ko";
import { getActionById } from "@/lib/server/actions";
import { listOwnCapabilities } from "@/lib/server/capabilities";

export default async function EditActionPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [action, capabilities] = await Promise.all([
    getActionById(id),
    listOwnCapabilities().catch(() => []),
  ]);
  if (!action) {
    notFound();
  }

  return (
    <>
      <HubPageHeader title={`${hubCopy.action.edit}: ${action.title}`} />
      <ActionForm mode="edit" capabilities={capabilities} initial={action} />
    </>
  );
}
