import { PublishStudioClient } from "@/components/mvp/publish-studio-client";
import { HubPageHeader } from "@/components/hub/hub-page-header";
import { mvpCopy } from "@/lib/mvp/copy-ko";
import { isMvpStubEnabled } from "@/lib/server/mvp/demo-fixtures";

export default function DeveloperPublishPage() {
  return (
    <>
      <HubPageHeader title={mvpCopy.publish.title} description={mvpCopy.publish.lead} />
      <PublishStudioClient stubMode={isMvpStubEnabled()} />
    </>
  );
}
