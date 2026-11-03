import { EcosystemMap } from "@/components/mvp/ecosystem-map";
import { HubPageHeader } from "@/components/hub/hub-page-header";
import { mvpCopy } from "@/lib/mvp/copy-ko";

export default function JoinHubPage() {
  return (
    <>
      <HubPageHeader title={mvpCopy.join.title} description={mvpCopy.join.lead} />
      <EcosystemMap />
    </>
  );
}
