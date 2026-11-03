import { HubPageHeader } from "@/components/hub/hub-page-header";
import { ActionForm } from "@/components/hub/action-form";
import { hubCopy } from "@/lib/hub/copy-ko";
import { listOwnCapabilities } from "@/lib/server/capabilities";

export default async function NewActionPage({
  searchParams,
}: {
  searchParams: Promise<{ capabilityId?: string }>;
}) {
  const { capabilityId } = await searchParams;
  const capabilities = await listOwnCapabilities().catch(() => []);
  const ordered =
    capabilityId && capabilities.some((c) => c.id === capabilityId)
      ? [
          ...capabilities.filter((c) => c.id === capabilityId),
          ...capabilities.filter((c) => c.id !== capabilityId),
        ]
      : capabilities;

  return (
    <>
      <HubPageHeader title={hubCopy.action.create} description="Action Standard 항목을 Hub에 등록합니다." />
      <ActionForm mode="create" capabilities={ordered} />
    </>
  );
}
