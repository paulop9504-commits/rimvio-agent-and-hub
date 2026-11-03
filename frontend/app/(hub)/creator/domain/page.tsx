import { DomainStudioClient } from "@/components/mvp/domain-studio-client";
import { HubPageHeader } from "@/components/hub/hub-page-header";
import { mvpCopy } from "@/lib/mvp/copy-ko";
import { isMvpStubEnabled } from "@/lib/server/mvp/demo-fixtures";

export default function CreatorDomainPage() {
  return (
    <>
      <HubPageHeader title={mvpCopy.domain.title} description={mvpCopy.domain.lead} />
      <DomainStudioClient stubMode={isMvpStubEnabled()} />
    </>
  );
}
