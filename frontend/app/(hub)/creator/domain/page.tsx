import { DomainWorkspaceClient } from "@/components/creator/domain-workspace-client";
import { isMvpStubEnabled } from "@/lib/server/mvp/demo-fixtures";

export default function CreatorDomainPage() {
  return <DomainWorkspaceClient stubMode={isMvpStubEnabled()} />;
}
