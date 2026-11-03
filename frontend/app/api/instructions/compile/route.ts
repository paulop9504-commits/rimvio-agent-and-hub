import { NextResponse } from "next/server";
import type { CompileInstructionRequest } from "@rimvio/shared";
import { demoCompileInstruction, isMvpStubEnabled } from "@/lib/server/mvp/demo-fixtures";
import { mvpNotImplemented } from "@/lib/server/mvp/stub-response";

export async function POST(request: Request) {
  let body: CompileInstructionRequest;
  try {
    body = (await request.json()) as CompileInstructionRequest;
  } catch {
    return NextResponse.json(
      { ok: false, code: "validation_error", message: "Invalid JSON body" },
      { status: 400 },
    );
  }

  if (!body.domainId || !body.naturalLanguage?.trim()) {
    return NextResponse.json(
      { ok: false, code: "validation_error", message: "domainId and naturalLanguage required" },
      { status: 400 },
    );
  }

  if (isMvpStubEnabled()) {
    return NextResponse.json({ ok: true, data: demoCompileInstruction() });
  }

  return mvpNotImplemented(
    "Instruction compile — AI team: NL → InstructionDocument steps + compareRules.",
    { contract: "CompileInstructionRequest → CompileInstructionResponse" },
  );
}
