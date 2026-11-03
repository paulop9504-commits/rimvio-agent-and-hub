import { AgentWorkspaceClient } from "@/components/mvp/agent-workspace-client";
import { HubPageHeader } from "@/components/hub/hub-page-header";
import { mvpCopy } from "@/lib/mvp/copy-ko";
import { isMvpStubEnabled } from "@/lib/server/mvp/demo-fixtures";

export default function AgentWorkspacePage() {
  return (
    <>
      <HubPageHeader title={mvpCopy.workspace.title} description={mvpCopy.workspace.lead} />
      <AgentWorkspaceClient stubMode={isMvpStubEnabled()} />
    </>
  );
}
