import { NextResponse } from "next/server";
import type { AgentRunRequest } from "@rimvio/shared";
import { demoAgentRun, isMvpStubEnabled } from "@/lib/server/mvp/demo-fixtures";
import { mvpNotImplemented } from "@/lib/server/mvp/stub-response";

export async function POST(request: Request) {
  let body: AgentRunRequest;
  try {
    body = (await request.json()) as AgentRunRequest;
  } catch {
    return NextResponse.json(
      { ok: false, code: "validation_error", message: "Invalid JSON body" },
      { status: 400 },
    );
  }

  if (!body.utterance?.trim()) {
    return NextResponse.json(
      { ok: false, code: "validation_error", message: "utterance is required" },
      { status: 400 },
    );
  }

  if (isMvpStubEnabled()) {
    const runId = `run-${Date.now()}`;
    return NextResponse.json({ ok: true, data: demoAgentRun(runId) });
  }

  return mvpNotImplemented(
    "Agent run — backend: discovery → compose Domain+Instruction+Capability → Browser Runtime.",
    { contract: "AgentRunRequest → AgentRunResult", utterance: body.utterance.slice(0, 120) },
  );
}
