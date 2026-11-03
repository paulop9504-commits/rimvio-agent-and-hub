import { NextResponse } from "next/server";
import type { AnalyzeDomainRequest } from "@rimvio/shared";
import { demoAnalyzeDomain, isMvpStubEnabled } from "@/lib/server/mvp/demo-fixtures";
import { mvpNotImplemented } from "@/lib/server/mvp/stub-response";

export async function POST(request: Request) {
  let body: AnalyzeDomainRequest;
  try {
    body = (await request.json()) as AnalyzeDomainRequest;
  } catch {
    return NextResponse.json(
      { ok: false, code: "validation_error", message: "Invalid JSON body" },
      { status: 400 },
    );
  }

  if (!body.url?.trim()) {
    return NextResponse.json(
      { ok: false, code: "validation_error", message: "url is required" },
      { status: 400 },
    );
  }

  if (isMvpStubEnabled()) {
    return NextResponse.json({ ok: true, data: demoAnalyzeDomain(body.url.trim()) });
  }

  return mvpNotImplemented(
    "Domain analysis — implement crawl + Action Label extraction (AI/backend).",
    { contract: "AnalyzeDomainRequest → AnalyzeDomainResponse", hook: "lib/server/mvp/" },
  );
}
