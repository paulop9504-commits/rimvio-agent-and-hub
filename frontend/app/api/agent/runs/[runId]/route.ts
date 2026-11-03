import { NextResponse } from "next/server";
import { demoAgentRun, isMvpStubEnabled } from "@/lib/server/mvp/demo-fixtures";
import { mvpNotImplemented } from "@/lib/server/mvp/stub-response";

type Params = { params: Promise<{ runId: string }> };

export async function GET(_request: Request, { params }: Params) {
  const { runId } = await params;

  if (isMvpStubEnabled()) {
    return NextResponse.json({ ok: true, data: demoAgentRun(runId) });
  }

  return mvpNotImplemented("Agent run status — backend: poll execution + evidence.", {
    contract: "GET → AgentRunResult",
    runId,
  });
}
