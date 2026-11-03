import { NextResponse } from "next/server";
import type { PublishReleasePackageRequest } from "@rimvio/shared";
import { demoReleasePackage, isMvpStubEnabled } from "@/lib/server/mvp/demo-fixtures";
import { mvpNotImplemented } from "@/lib/server/mvp/stub-response";

export async function POST(request: Request) {
  let body: PublishReleasePackageRequest;
  try {
    body = (await request.json()) as PublishReleasePackageRequest;
  } catch {
    return NextResponse.json(
      { ok: false, code: "validation_error", message: "Invalid JSON body" },
      { status: 400 },
    );
  }

  if (!body.domainId || !body.instructionId || !body.capabilityId || !body.title?.trim()) {
    return NextResponse.json(
      {
        ok: false,
        code: "validation_error",
        message: "title, domainId, instructionId, capabilityId required",
      },
      { status: 400 },
    );
  }

  if (isMvpStubEnabled()) {
    return NextResponse.json({ ok: true, data: demoReleasePackage() });
  }

  return mvpNotImplemented(
    "Release publish — backend: persist ReleasePackage + evidence gate.",
    { contract: "PublishReleasePackageRequest → ReleasePackage" },
  );
}
