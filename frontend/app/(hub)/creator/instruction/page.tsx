import { InstructionStudioClient } from "@/components/mvp/instruction-studio-client";
import { HubPageHeader } from "@/components/hub/hub-page-header";
import { mvpCopy } from "@/lib/mvp/copy-ko";
import { isMvpStubEnabled } from "@/lib/server/mvp/demo-fixtures";

export default function CreatorInstructionPage() {
  return (
    <>
      <HubPageHeader title={mvpCopy.instruction.title} description={mvpCopy.instruction.lead} />
      <InstructionStudioClient stubMode={isMvpStubEnabled()} />
    </>
  );
}
